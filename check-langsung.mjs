// Hujung ke hujung: beberapa murid masuk serentak di JawiZ, dashboard yang sedang terbuka mengesan mereka sendiri.
// Pelayar sebenar → tiruan API Supabase → satu Postgres setempat dengan kedua-dua fail SQL.
import { chromium } from "playwright";
import { PGlite } from "@electric-sql/pglite";
import fs from "node:fs";
import assert from "node:assert/strict";
const app = process.env.URL || "http://localhost:4612", papan = process.env.PAPAN || "http://localhost:4615";
const supa = fs.readFileSync("dashboard/config.js", "utf8").match(/https:[^"]+/)[0];
const db = new PGlite();
await db.exec(`create role anon; create role authenticated; create schema auth; create schema storage;
create table auth.users(id uuid primary key, email text, email_confirmed_at timestamptz default now(), last_sign_in_at timestamptz);
create table auth.sessions(id uuid primary key default gen_random_uuid(), user_id uuid references auth.users(id) on delete cascade, user_agent text);
create table storage.buckets(id text primary key,name text,public boolean,allowed_mime_types text[]);
create function auth.uid() returns uuid language sql stable as $$ select nullif(current_setting('request.sub',true),'')::uuid $$;
grant usage on schema auth, public to anon, authenticated;`);
for (const f of ["supabase.sql", "supabase-dashboard.sql"]) await db.exec(fs.readFileSync(f, "utf8"));
await db.exec("update jawiz_dalaman.tetapan set terbuka=true; insert into jawiz_dalaman.cikgu(emel,utama) values('cikgu@example.com',true)");
const orang = ["aina", "danish", "hana", "iman", "cikgu"], uid = (w) => "00000000-0000-4000-8000-" + String(orang.indexOf(w) + 1).padStart(12, "0");
const lama = "00000000-0000-4000-8000-000000000099";
await db.query("insert into auth.users(id,email) values($1,'lama@example.com')", [lama]);
await db.query("update jawiz_peserta set nama='Lama', aktif=now()-interval '3 days' where id=$1", [lama]);
await db.query("insert into jawiz_dalaman.log_masuk(owner,peranti,masa) select $1,'Windows · Chrome',now()-interval '3 days'-g*interval '1 hour' from generate_series(70,1,-1) g", [lama]);
const b64 = (o) => Buffer.from(JSON.stringify(o)).toString("base64url");
let lock = Promise.resolve();
const giliran = (f) => (lock = lock.catch(() => {}).then(f));
const sql = (q, a) => giliran(async () => (await db.query(q, a)).rows);
const sebagai = (sub, q, a) => giliran(async () => {
  await db.query("select set_config('request.sub',$1,false)", [sub || ""]); await db.exec("set role " + (sub ? "authenticated" : "anon"));
  try { return (await db.query(q, a)).rows; } finally { await db.exec("reset role"); }
});
async function sesi(who, baharu, ua) {
  const id = uid(who), email = who + "@example.com";
  await sql("insert into auth.users(id,email) values($1,$2) on conflict(id) do nothing", [id, email]);
  if (baharu) await sql("insert into auth.sessions(user_id,user_agent) values($1,$2)", [id, ua]); // seperti Supabase: sesi baharu hanya semasa log masuk
  const exp = Math.floor(Date.now() / 1000) + 36000;
  return { access_token: [b64({ alg: "HS256" }), b64({ sub: id, exp, role: "authenticated" }), "x"].join("."), token_type: "bearer", expires_in: 36000, expires_at: exp, refresh_token: "r-" + who, user: { id, aud: "authenticated", role: "authenticated", email, app_metadata: { provider: "google" }, user_metadata: { full_name: who }, created_at: new Date().toISOString() } };
}
const ralat = [], cors = { "access-control-allow-origin": "*", "access-control-allow-headers": "*", "access-control-allow-methods": "*" };
const api = (dev) => async (route) => {
  const q = route.request(), u = new URL(q.url()), hujung = u.pathname.split("/").at(-1);
  const hantar = (status, b) => route.fulfill({ status, headers: cors, contentType: "application/json", body: JSON.stringify(b ?? null) }).catch(() => {});
  if (dev.putus) return route.abort();
  if (q.method() === "OPTIONS") return route.fulfill({ status: 200, headers: cors });
  if (hujung === "settings") return hantar(200, { external: { google: true } });
  if (hujung === "authorize") return route.fulfill({ contentType: "text/html", body: `<script>location.replace(${JSON.stringify(u.searchParams.get("redirect_to") + "?code=" + dev.who)})</script>` });
  if (hujung === "token") { const b = q.postDataJSON(); return hantar(200, await sesi(b.auth_code || b.refresh_token.slice(2), !!b.auth_code, q.headers()["user-agent"])); }
  if (hujung === "logout") return route.fulfill({ status: 204, headers: cors });
  const tok = (q.headers().authorization || "").split(" ")[1] || "", sub = tok.split(".").length === 3 ? JSON.parse(Buffer.from(tok.split(".")[1], "base64url")).sub : "";
  try {
    if (u.pathname.includes("/rpc/")) { const a = q.postDataJSON() || {}, k = Object.keys(a); return hantar(200, (await sebagai(sub, `select ${hujung}(${k.map((x, i) => x + "=>$" + (i + 1))}) r`, k.map((x) => a[x])))[0].r); }
    if (q.method() === "POST") {
      for (const r of q.postDataJSON()) await sebagai(sub, "insert into jawiz_progress(owner,activity,value) values($1,$2,$3) on conflict(owner,activity) do update set value=excluded.value", [r.owner, r.activity, JSON.stringify(r.value)]);
      return hantar(201);
    }
    const o = u.searchParams.get("owner");
    return hantar(200, await sebagai(sub, `select * from ${hujung} ${o ? "where owner=$1" : ""}`, o ? [o.slice(3)] : []));
  } catch (e) { ralat.push("API " + hujung + ": " + e.message); return hantar(400, { code: e.code, message: e.message }); }
};
const browser = await chromium.launch({ channel: "chrome" });
async function buka(url, dev = {}, lebar = 390) {
  const ctx = await browser.newContext({ viewport: { width: lebar, height: 850 }, reducedMotion: "reduce", serviceWorkers: "block" });
  await ctx.route("**/config.js", (r) => r.fulfill({ contentType: "text/javascript", body: `window.JAWIZ_CONFIG={supabaseUrl:"${supa}",supabaseKey:"kunci-ujian"}` }));
  await ctx.route(supa + "/**", api(dev));
  const p = await ctx.newPage(); p.setDefaultTimeout(20000); p.on("pageerror", (e) => ralat.push(e.message)); p.dev = dev;
  await p.goto(url); return p;
}
const masuk = async (p) => { await p.locator(".google").click(); await p.waitForSelector(".masuksebagai"); };
const bernama = async (p, n) => { await p.fill(".input", n); await p.locator(".welcome .lime").click(); await p.getByText("Langkau").click(); };
const pergi = (p, u) => p.evaluate((u) => { history.pushState({}, "", u); dispatchEvent(new PopStateEvent("popstate")); }, u);

const [utama, log, senarai, a, b, c] = await Promise.all([buka(papan + "/", {}, 1440), buka(papan + "/log-masuk", {}, 1440), buka(papan + "/murid"), ...["aina", "danish", "hana"].map((who) => buka(app + "/", { who }))]);
await utama.waitForSelector(".hadir"); await utama.getByText("Langsung").waitFor();
await log.locator("[data-lagi]").click(); await log.waitForFunction(() => document.querySelectorAll(".baris").length === 70);
await senarai.waitForSelector(".orang-semua"); await senarai.fill(".cari input", "example"); await senarai.waitForTimeout(3200);
for (const p of [utama, log, senarai]) await p.evaluate(() => (window.asal = 1)); // hilang jika halaman dimuat semula

// 1. Tiga murid menekan butang Google pada masa yang sama
const t0 = Date.now();
await Promise.all([a, b, c].map(masuk));
await utama.waitForFunction(() => document.querySelectorAll(".hadir li.baharu").length === 3);
const saat = (Date.now() - t0) / 1000;
assert.match(await utama.innerText("#pesan"), /baru masuk/);
await Promise.all([bernama(a, "Aina"), bernama(b, "Danish"), bernama(c, "Hana")]);
await utama.waitForFunction(() => ["Aina", "Danish", "Hana"].every((n) => [...document.querySelectorAll(".hadir li")].some((l) => l.innerText.includes(n) && l.innerText.includes("Dalam talian"))));
assert.match(await utama.innerText(".kad-kad"), /3 murid dalam talian/);
assert.equal((await sql("select * from jawiz_dalaman.log_masuk where owner<>$1", [lama])).length, 3);
if (process.env.QA) await utama.screenshot({ path: process.env.QA + "/langsung-pc.png" });
console.log(`1. Tiga murid masuk serentak, muncul di dashboard dalam ${saat.toFixed(1)} saat tanpa muat semula`);

// 2. Senarai log masuk panjang yang sudah dibuka tidak hilang, dan baris baharu di atas
await log.waitForFunction(() => document.querySelectorAll(".baris").length === 73); assert.equal(await log.locator(".baris.baharu").count(), 3);
console.log("2. Senarai log masuk bertambah kepada 73 baris, baris lama kekal");

// 3. Kursor di kotak cari tidak lagi menghalang data baharu, dan tulisan kekal
await senarai.waitForFunction(() => document.querySelectorAll(".orang-semua .orang").length === 4 && document.querySelector(".orang-semua").innerText.includes("Hana"));
assert.deepEqual(await senarai.evaluate(() => [document.activeElement.tagName, document.activeElement.value, document.activeElement.selectionStart]), ["INPUT", "example", 7]);
console.log("3. Senarai murid dikemas kini semasa kotak cari digunakan");

// 4. Murid masuk tanpa belajar tetap dikira aktif; aktiviti muncul sendiri
assert.equal((await sql("select count(*)::int n from jawiz_sejarah"))[0].n, 0);
assert.match(await utama.innerText(".muka-depan"), /3 murid membuka JawiZ hari ini/);
await pergi(a, "/bab/1/nota/1"); await a.locator(".dock .lime").click();
await utama.waitForFunction(() => document.querySelector(".halaman").innerText.includes("Baca") && [...document.querySelectorAll(".baris.baca .nama")].some((x) => x.innerText === "Aina"));
assert.equal(await utama.locator("details[open]").count(), 0); await utama.locator("details summary").click();
await pergi(c, "/bab/3/nota/1"); await c.locator(".dock .lime").click(); // jadual terbuka tidak menghentikan kemas kini dan tidak tertutup
await utama.waitForFunction(() => document.querySelector("details[open]") && [...document.querySelectorAll(".baris.baca .nama")].some((x) => x.innerText === "Hana"));
console.log("4. Masuk sahaja sudah dikira aktif, dan topik yang dibaca muncul sendiri");

// 5. Tanda hadir: tempat terakhir belajar kekal, tiada sejarah palsu, dan padam selepas dua minit senyap
await pergi(a, "/bab/2"); await a.locator(".topic").nth(1).click(); await a.waitForFunction(() => location.pathname.includes("/nota/"));
const terakhir = async () => (await sql("select value from jawiz_progress where owner=$1 and activity='last'", [uid("aina")]))[0].value;
for (let i = 0; i < 40 && (await terakhir()).id !== 2; i++) await a.waitForTimeout(100);
await a.reload(); await a.waitForSelector(".dock");
for (let i = 0; i < 60 && !((await terakhir()).h > Date.now() - 5000); i++) await a.waitForTimeout(100);
const v = await terakhir(); assert.equal(v.id, 2); assert(v.h > Date.now() - 9000 && v.t < v.h);
assert.equal((await sql("select count(*)::int n from jawiz_sejarah"))[0].n, 2);
await b.context().close(); await sql("update jawiz_peserta set aktif=now()-interval '3 minutes' where id=$1", [uid("danish")]); await sql("update jawiz_dalaman.log_masuk set masa=masa-interval '3 minutes' where owner=$1", [uid("danish")]);
await utama.waitForFunction(() => { const l = [...document.querySelectorAll(".hadir li")].find((l) => l.innerText.includes("Danish")); return l && !l.innerText.includes("Dalam talian"); });
console.log("5. Tanda hadir tidak menukar kemajuan, dan padam apabila murid pergi");

// 6. Satu akaun pada dua peranti, dan cikgu yang masuk tidak dikira sebagai murid
const [a2, g] = await Promise.all([buka(app + "/", { who: "aina" }), buka(app + "/", { who: "cikgu" })]);
await Promise.all([a2.locator(".google").click(), masuk(g)]);
await log.waitForFunction(() => document.querySelectorAll(".baris").length === 75);
await utama.waitForFunction(() => [...document.querySelectorAll(".hadir li")].some((l) => l.innerText.includes("Cikgu ·")));
assert.equal(await utama.locator(".hadir li", { hasText: "Aina" }).count(), 1); assert.equal(await utama.locator(".kad b").first().innerText(), "4");
console.log("6. Dua peranti satu akaun kekal seorang murid; cikgu dilabel dan tidak dikira murid");

// 7. Internet dashboard terputus dan kembali; log masuk semasa terputus tetap diumumkan
utama.dev.putus = true; await utama.getByText("Terputus").waitFor(); assert.equal(await utama.locator(".hadir").count(), 1);
const d = await buka(app + "/", { who: "iman" }); await masuk(d); utama.dev.putus = false;
await utama.getByText("Langsung").waitFor({ timeout: 32000 }); await utama.waitForFunction(() => document.querySelector(".hadir").innerText.includes("Baru sahaja") || document.querySelectorAll(".hadir li.baharu").length >= 5);
console.log("7. Dashboard pulih sendiri selepas Internet terputus");

// 8. JawiZ dibuka semasa awan terputus: kemajuan awan masuk sendiri apabila talian kembali
a2.dev.putus = true; await a2.waitForSelector(".kid"); await a2.evaluate((id) => { const k = "jawiz." + id, d = JSON.parse(localStorage[k]); delete d["baca1-0"]; localStorage[k] = JSON.stringify(d); }, uid("aina"));
await a2.reload(); await a2.getByText("Rekod awan tidak dapat dibuka").waitFor({ timeout: 30000 }); a2.dev.putus = false; await a2.evaluate(() => dispatchEvent(new Event("online")));
await a2.waitForFunction((id) => JSON.parse(localStorage["jawiz." + id] || "{}")["baca1-0"], uid("aina"));
console.log("8. Rekod awan dibuka semula sebaik sahaja talian kembali");

for (const p of [utama, log, senarai]) assert.equal(await p.evaluate(() => window.asal), 1);
assert.deepEqual(ralat, []); console.log("OK langsung"); await browser.close(); process.exit(0);
