// Ujian log masuk murid dan ruang guru: pelayar sebenar → tiruan API Supabase → Postgres setempat.
import { chromium } from "playwright";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import fs from "node:fs";
import assert from "node:assert/strict";
const base = process.env.URL || "http://localhost:4612";
const db = new PGlite({ extensions: { pgcrypto } });
await db.exec(`create role anon; create role authenticated; create schema auth; create schema storage;
create table auth.users(id uuid primary key);
create table storage.buckets(id text primary key,name text,public boolean,allowed_mime_types text[]);
create function auth.jwt() returns jsonb language sql stable as $$ select coalesce(nullif(current_setting('request.jwt.claims',true),''),'{}')::jsonb $$;
create function auth.uid() returns uuid language sql stable as $$ select (auth.jwt()->>'sub')::uuid $$;
grant usage on schema auth, public to anon, authenticated;`);
await db.exec(fs.readFileSync("supabase.sql", "utf8"));
const b64 = (o) => Buffer.from(JSON.stringify(o)).toString("base64url");
let n = 0;
async function newUser(anonymous) {
  const id = "00000000-0000-4000-8000-" + String(++n).padStart(12, "0");
  await db.query("insert into auth.users values($1)", [id]);
  const exp = Math.floor(Date.now() / 1000) + 36000;
  const user = { id, aud: "authenticated", role: "authenticated", is_anonymous: anonymous, email: anonymous ? "" : "cikgu@example.com", app_metadata: {}, user_metadata: {}, created_at: new Date().toISOString() };
  return { access_token: [b64({ alg: "HS256" }), b64({ sub: id, exp, is_anonymous: anonymous, role: "authenticated" }), "x"].join("."), token_type: "bearer", expires_in: 36000, expires_at: exp, refresh_token: "r" + n, user };
}
let lock = Promise.resolve();
const query = (claims, sql, args) =>
  (lock = lock.catch(() => {}).then(async () => {
    await db.query("select set_config('request.jwt.claims',$1,false)", [claims ? JSON.stringify(claims) : ""]);
    await db.exec("set role " + (claims ? "authenticated" : "anon"));
    try {
      return (await db.query(sql, args)).rows;
    } finally {
      await db.exec("reset role");
    }
  }));
async function api(route) {
  const req = route.request(), u = new URL(req.url());
  const cors = { "access-control-allow-origin": "*", "access-control-allow-headers": "*", "access-control-allow-methods": "*" };
  const send = (status, body) => route.fulfill({ status, headers: cors, contentType: "application/json", body: JSON.stringify(body) });
  if (req.method() === "OPTIONS") return route.fulfill({ status: 200, headers: cors });
  if (u.pathname.endsWith("/signup")) return send(200, await newUser(true));
  if (u.pathname.endsWith("/logout")) return route.fulfill({ status: 204, headers: cors });
  const tok = (req.headers().authorization || "").split(" ")[1] || "";
  const claims = tok.split(".").length === 3 ? JSON.parse(Buffer.from(tok.split(".")[1], "base64url")) : null;
  const name = u.pathname.split("/").at(-1), body = req.postDataJSON?.();
  try {
    if (u.pathname.includes("/rpc/")) {
      const k = Object.keys(body || {});
      const r = await query(claims, `select ${name}(${k.map((x, i) => x + "=>$" + (i + 1)).join(",")}) r`, k.map((x) => body[x]));
      return send(200, r[0].r);
    }
    if (req.method() === "POST") {
      for (const r of body) {
        const k = Object.keys(r);
        await query(claims, `insert into ${name}(${k}) values(${k.map((_, i) => "$" + (i + 1))}) on conflict(${k[0]},activity) do update set value=excluded.value`, k.map((x) => (x === "value" ? JSON.stringify(r[x]) : r[x])));
      }
      return send(201, null);
    }
    if (req.method() === "DELETE") return send(200, await query(claims, `delete from ${name} where id=$1`, [u.searchParams.get("id").slice(3)]));
    if (name === "jawiz_kelas") {
      const rows = await query(claims, "select id,nama,kod from jawiz_kelas order by dibuat", []);
      for (const k of rows) {
        k.jawiz_murid = await query(claims, "select id,nama from jawiz_murid where kelas=$1", [k.id]);
        for (const m of k.jawiz_murid) m.jawiz_rekod = await query(claims, "select activity,value from jawiz_rekod where murid=$1", [m.id]);
      }
      return send(200, rows);
    }
    const f = [...u.searchParams].find(([k]) => k !== "select");
    return send(200, await query(claims, `select * from ${name} ${f ? `where ${f[0]}=$1` : ""}`, f ? [f[1].slice(3)] : []));
  } catch (e) {
    return send(400, { code: e.code, message: e.message });
  }
}
const browser = await chromium.launch({ channel: "chrome" });
const errors = [];
async function device(session) {
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, reducedMotion: "reduce", serviceWorkers: "block" });
  await ctx.route("**/config.js", (r) => r.fulfill({ contentType: "text/javascript", body: 'window.JAWIZ_CONFIG={supabaseUrl:"https://contoh.supabase.co",supabaseKey:"kunci-ujian"}' }));
  await ctx.route("https://contoh.supabase.co/**", api);
  if (session) await ctx.addInitScript((s) => localStorage["sb-contoh-auth-token"] || localStorage.setItem("sb-contoh-auth-token", s), JSON.stringify(session));
  const p = await ctx.newPage();
  p.setDefaultTimeout(8000);
  p.on("pageerror", (e) => errors.push(e.message));
  p.on("dialog", (d) => d.accept("Kelas Dua"));
  await p.goto(base);
  return p;
}
const goto = (p, h) => p.evaluate((h) => (location.hash = h), h);
const guru = await device(await newUser(false));
await guru.waitForSelector(".welcome");
await guru.getByText("Saya murid").click();
await guru.fill(".input", "Cikgu");
await guru.locator(".welcome .lime").click();
await goto(guru, "guru");
await guru.fill(".addform .input", "3 Bestari");
await guru.locator(".addform .primary").click();
await guru.waitForSelector(".code b");
const kod = await guru.textContent(".code b");
for (const nama of ["Aina", "Danish"]) {
  await guru.fill(".addform .input", nama);
  await guru.locator(".addform .primary").click();
  await guru.locator(".row", { hasText: nama }).waitFor();
}
const pin = (await guru.locator(".pins > div", { hasText: "Aina" }).locator("strong").textContent()).slice(-4);
await guru.fill(".addform .input", "aina");
await guru.locator(".addform .primary").click();
await guru.getByText("Nama itu sudah ada").waitFor();
await guru.screenshot({ path: "qa/guru-sebenar.png", fullPage: true });
console.log("1. Guru membina kelas dan mendapat PIN");
const masuk = async (p, x) => {
  await p.getByText("Saya murid").click();
  await p.getByText("Saya ada kod kelas").click();
  const i = p.locator(".login input");
  await i.nth(0).fill(kod.toLowerCase());
  await i.nth(1).fill("aina");
  await i.nth(2).fill(x);
  await p.locator(".login .lime").click();
};
const murid = await device();
await masuk(murid, pin === "0000" ? "1111" : "0000");
await murid.getByText("tidak sepadan").waitFor();
await murid.locator(".login input").nth(2).fill(pin);
await murid.locator(".login .lime").click();
await murid.waitForSelector(".hero");
assert.equal(await murid.innerText(".kid"), "Aina");
await goto(murid, "nota/1/0");
await murid.locator(".dock .lime").click();
await murid.waitForTimeout(500);
// Belajar tanpa Internet, kemudian sambung semula
await murid.context().setOffline(true);
await murid.context().route("https://contoh.supabase.co/**", (r) => r.abort());
await murid.locator(".dock .lime").click();
await murid.waitForFunction(() => location.pathname.endsWith("/nota/3"));
await goto(murid, "profil");
await murid.getByText("Menunggu Internet").waitFor();
await murid.context().unroute("https://contoh.supabase.co/**");
await murid.context().route("https://contoh.supabase.co/**", api);
await murid.context().setOffline(false);
await murid.getByText("Kemajuan disimpan dalam akaun").waitFor();
console.log("2. Murid masuk, belajar luar talian dan disegerakkan");
const lain = await device();
await masuk(lain, pin);
await lain.waitForSelector(".hero");
await goto(lain, "bab/1");
await lain.waitForSelector(".topic");
assert.equal(await lain.locator(".topic.done").count(), 2);
await lain.reload();
await lain.waitForSelector(".topic.done");
console.log("3. Kemajuan sama pada peranti kedua");
await guru.bringToFront();
await goto(guru, "home");
await goto(guru, "guru");
await guru.locator(".row", { hasText: "Aina" }).click();
await guru.getByText("2/5 topik").waitFor();
await guru.getByText("PIN baharu").click();
await guru.waitForSelector(".pins");
await guru.locator(".row", { hasText: "Danish" }).click();
await guru.getByText("Buang murid").click();
await guru.waitForFunction(() => document.querySelectorAll("main .stack .row").length === 1);
console.log("4. Guru melihat kemajuan, menukar PIN dan membuang murid");
assert.deepEqual(errors, []);
console.log("OK akaun");
await browser.close();
process.exit(0);
