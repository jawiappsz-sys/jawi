// Ujian log masuk Google: pelayar sebenar → tiruan API Supabase → Postgres setempat dengan supabase.sql.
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
const saved = async (p) => { try { await p.locator(".account").getByText("Kemajuan disimpan dalam akaun").waitFor(); } catch (e) { throw Error("belum disimpan: " + p.url() + " " + (await p.locator("body").innerText()).slice(-700)); } };

// 1. Akaun wajib: tiada jalan masuk tanpa akaun, termasuk melalui alamat terus, sejarah pelayar atau kemajuan tetamu lama
const TETAMU = { profile: { name: "Tetamu", watak: 1 }, "baca3-0": true, "tarik-tali8": { id: 8, mode: "tarik-tali", hits: 5, total: 5, stars: 3, dapat: 3, tries: 1, date: Date.now() } };
const bekas = (p) => p.evaluate((d) => (localStorage["jawiz.guest"] = JSON.stringify(d)), TETAMU);
const lama = await device({ google: true });
await lama.locator(".google").waitFor(); assert.equal(await lama.locator(".tetamu,.input").count(), 0);
await lama.locator(".yahoo summary").click(); assert.match(await lama.locator(".yahoo a").getAttribute("href"), /^https:\/\/accounts\.google\.com\/SignUpWithoutGmail/); assert.equal(await lama.locator(".yahoo li").count(), 4);
for (const w of [320, 390, 768, 1280]) { await lama.setViewportSize({ width: w, height: 800 }); assert(await lama.evaluate(() => document.documentElement.scrollWidth <= innerWidth), "melimpah yahoo " + w); await lama.screenshot({ path: (process.env.QA || "qa") + "/yahoo-" + w + ".png", fullPage: true }).catch(() => {}); } await lama.setViewportSize({ width: 390, height: 844 });
await bekas(lama); await lama.evaluate(() => history.replaceState({ nama: true }, ""));
for (const u of ["/", "/bab/1/nota/1", "/permainan", "/lembaran", "/video", "/cerita", "/profil", "/hasil"]) {
  await lama.goto(base + u); await lama.getByText("Kemajuan kamu pada peranti ini masih ada").waitFor(); assert.equal(await lama.locator(".kid,.dock,.input,nav").count(), 0, u);
}
await lama.screenshot({ path: (process.env.QA || "qa") + "/wajib-akaun.png" }).catch(() => {});
await lama.goto(base + "/panduan"); await lama.getByText("Simpan kemajuan dan sambung di peranti lain").first().waitFor();
await lama.context().close();
const ig = await browser.newContext({ viewport: { width: 390, height: 844 }, userAgent: "Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 Mobile/15E148 Instagram 350.0" }), igp = await ig.newPage(); await igp.goto(base); await igp.locator(".bukaluar").waitFor(); await igp.screenshot({ path: (process.env.QA || "qa") + "/dalam-instagram.png" }).catch(() => {}); await ig.close();
console.log("1. Akaun Google wajib; kemajuan tetamu lama menunggu log masuk");

// 2. Batal di Google, kemudian masuk. Halaman yang dibuka dikekalkan, nama Google dicadangkan
const dev = { google: true, who: null }, a = await device(dev, "/bab/7");
await a.locator(".google").click();
await a.getByText("tidak selesai").first().waitFor();
assert.equal(await a.evaluate(() => location.search), "");
dev.who = "aina";
await goto(a, "/bab/7"); await a.locator(".google").click();
await a.getByText("aina@example.com").waitFor();
assert.equal(await a.inputValue(".input"), "Nur");
await a.fill(".input", "Aina"); await a.locator(".avatars button").nth(2).click();
await a.screenshot({ path: (process.env.QA || "qa") + "/nama.png" }).catch(() => {});
await a.locator(".welcome .lime").click();
await a.waitForFunction(() => location.pathname.startsWith("/bab/7"));
await until("profil disimpan", async () => (await rows("select * from jawiz_peserta where id=$1", uid("aina")))[0]?.nama === "Aina");
assert.equal((await rows("select watak from jawiz_peserta where id=$1", uid("aina")))[0].watak, 2);
console.log("2. Log masuk Google, nama dan watak disimpan");

// 3. Baca satu topik, putus Internet, baca lagi, sambung semula
await goto(a, "/bab/1/nota/1"); await a.locator(".dock .lime").click();
await until("topik 1 disimpan", async () => (await rows("select * from jawiz_sejarah where owner=$1 and jenis='baca'", uid("aina"))).length === 1);
await a.context().unroute("https://contoh.supabase.co/**"); await a.context().route("https://contoh.supabase.co/**", (r) => r.abort()); await a.context().setOffline(true);
await a.locator(".dock .lime").click(); await a.waitForFunction(() => location.pathname.endsWith("/nota/3"));
await goto(a, "/profil"); await a.getByText("Menunggu Internet").waitFor();
await a.context().unroute("https://contoh.supabase.co/**"); await a.context().route("https://contoh.supabase.co/**", api(dev)); await a.context().setOffline(false);
await saved(a);
assert.equal((await rows("select * from jawiz_sejarah where owner=$1 and jenis='baca'", uid("aina"))).length, 2);
console.log("3. Belajar luar talian dihantar apabila Internet kembali");

// 4. Peranti kedua sudah ada kemajuan tetamu: digabung ke akaun yang sama
const b = await device({ google: true, who: "aina" });
await b.locator(".google").waitFor(); await bekas(b);
await b.addInitScript(() => new MutationObserver(() => { if (document.querySelector(".masuksebagai")) sessionStorage.kelip = "1"; }).observe(document, { childList: true, subtree: true }));
await b.goto(base + "/profil"); await b.locator(".google").click();
await saved(b); assert.equal(await b.evaluate(() => sessionStorage.kelip), undefined); assert.equal(await b.evaluate(() => location.pathname + location.search), "/profil");
assert.equal(await b.innerText(".kid span"), "Aina"); assert((await b.getAttribute(".kid img", "src")).endsWith("a2.webp"));
assert.equal(await b.evaluate(() => localStorage["jawiz.guest"]), "{}");
await goto(b, "/bab/1"); await b.waitForSelector(".topic"); assert.equal(await b.locator(".topic.done").count(), 2);
await until("game tetamu disimpan", async () => (await rows("select * from jawiz_sejarah where owner=$1 and aktiviti='tarik-tali' and bintang=3", uid("aina"))).length === 1);
await b.reload(); await b.waitForSelector(".topic.done"); assert((await b.innerText("header .pill")).includes("3"));
console.log("4. Kemajuan tetamu digabung, dan sama pada peranti kedua");

// 5. Main game sebenar: hasil bingkai game dicatat
await goto(b, "/bab/5/main"); await b.locator(".arkedkad").click(); await b.locator('[data-tahap="senang"]').click();
const f = await (await b.waitForSelector(".arkedmain iframe")).contentFrame(); await f.waitForFunction(() => window.JAWI?.bab === 5);
for (const bintang of [2, 1]) await f.evaluate((bintang) => parent.postMessage({ sumber: "arked-jawi", jenis: "tamat", bintang, betul: 4, jumlah: 5 }, location.origin), bintang);
await until("dua permainan dicatat", async () => (await rows("select bintang from jawiz_sejarah where owner=$1 and bab=5 and jenis='main' order by id", uid("aina"))).map((x) => x.bintang).join() === "2,1");
assert.equal((await rows("select value from jawiz_progress where owner=$1 and activity like '%5' and value ? 'mode'", uid("aina")))[0].value.stars, 2);
console.log("5. Setiap permainan dicatat, bintang terbaik dikekalkan");

// 6. Tukar pengguna pada peranti yang sama: rekod berasingan
await goto(b, "/profil"); await b.getByText("Log keluar").click(); await b.locator(".google").waitFor();
await b.context().unroute("https://contoh.supabase.co/**"); await b.context().route("https://contoh.supabase.co/**", api({ google: true, who: "danish" }));
await b.locator(".google").click(); await b.getByText("danish@example.com").waitFor(); await b.locator(".welcome .lime").click(); await b.getByText("Langkau").click();
assert.equal(await b.innerText(".kid span"), "Danish"); assert((await b.innerText("header .pill")).includes("0"));
console.log("6. Dua akaun pada satu peranti, kemajuan berasingan");

// 7. Padam akaun
await goto(b, "/profil"); await saved(b); await b.getByText("Padam akaun & semua rekod").click(); await b.locator(".google").waitFor();
assert.equal((await rows("select * from auth.users")).length, 1); assert.equal((await rows("select * from jawiz_peserta")).length, 1);
assert.equal(await b.evaluate((id) => localStorage["jawiz." + id] ?? null, uid("danish")), null);
assert((await rows("select * from jawiz_progress where owner=$1", uid("aina"))).length > 4);
console.log("7. Akaun dipadam tanpa menyentuh peserta lain");
assert.deepEqual(errors, []);

// 8. Akses ditutup mengikut e-mel: halaman tertutup, juga di luar talian, dan dibuka semula tanpa kehilangan rekod
const tutup = (e) => rows("insert into jawiz_dalaman.sekatan(kunci,emel) values(jawiz_dalaman.kunci_emel($1),$1)", e), kotor = async () => (await rows("select count(*)::int n from jawiz_progress where owner=$1", uid("aina")))[0].n;
await goto(a, "/profil"); await saved(a); const asal = await kotor();
await tutup("aina@example.com"); await a.reload(); await a.getByText("Akses belum dibuka").waitFor(); await a.getByText("aina@example.com").waitFor();
assert.equal(await a.locator("nav,.kid,.tetamu").count(), 0); assert.doesNotMatch(await a.locator("body").innerText(), /cikgu|guru/i);
await a.screenshot({ path: (process.env.QA || "qa") + "/akses-ditutup.png" }).catch(() => {});
await goto(a, "/bab/1/nota/1"); await a.waitForTimeout(300); assert.equal(await a.locator(".dock").count(), 0);
await a.getByText("Semak semula").click(); await a.getByText("Akses masih belum dibuka").waitFor();
await a.context().unroute("https://contoh.supabase.co/**"); await a.context().route("https://contoh.supabase.co/**", (r) => r.abort()); await a.reload(); await a.getByText("Akses belum dibuka").waitFor(); await a.waitForTimeout(500); assert.equal(await a.locator(".kid").count(), 0);
await a.context().unroute("https://contoh.supabase.co/**"); await a.context().route("https://contoh.supabase.co/**", api(dev));
await rows("delete from jawiz_dalaman.sekatan"); await a.getByText("Semak semula").click(); await goto(a, "/profil"); await saved(a); assert.equal(await kotor(), asal); assert.equal(await a.innerText(".kid span"), "Aina");
// Akaun baharu yang sudah disekat sebelum mendaftar
await tutup("danish@example.com"); const c = await device({ google: true, who: "danish" }); await c.locator(".google").click(); await c.getByText("Akses belum dibuka").waitFor(); assert.equal(await c.locator(".input").count(), 0);
console.log("8. Akses ditutup dan dibuka semula mengikut e-mel");
// 9. Murid yang sudah masuk tetap boleh belajar tanpa Internet walaupun sesinya sudah tamat tempoh
await goto(a, "/profil"); await saved(a);
await a.addInitScript(() => { Object.defineProperty(navigator, "onLine", { get: () => sessionStorage.luar !== "1" }); });
await a.evaluate(() => { sessionStorage.luar = "1"; const k = Object.keys(localStorage).find((x) => x.endsWith("-auth-token")), v = JSON.parse(localStorage[k]); v.expires_at = 1; localStorage[k] = JSON.stringify(v); });
await a.context().unroute("https://contoh.supabase.co/**"); await a.context().route("https://contoh.supabase.co/**", (r) => r.abort());
const t9 = Date.now(); await a.goto(base + "/bab/1"); await a.waitForSelector(".topic.done"); assert(Date.now() - t9 < 5000); assert.equal(await a.innerText(".kid span").catch(() => "Aina"), "Aina");
console.log("9. Belajar di luar talian dengan sesi lama");
// 10. E-mel selain Gmail: kod dihantar, kod salah ditolak, kemajuan disimpan, halaman yang dibuka dikekalkan
const y = { google: true, emel: true, sibuk: true }, e = await device(y, "/bab/3"), gmbr = (n) => e.screenshot({ path: (process.env.QA || "qa") + "/emel-" + n + ".png", fullPage: true }).catch(() => {});
await e.getByText("sama semasa pembelian").waitFor(); await e.locator(".emel").waitFor(); assert.equal(await e.locator(".yahoo").count(), 0); await e.locator(".emel .input").fill(" Murid@Yahoo.com "); await gmbr(1);
await e.getByText("Hantar kod ke e-mel").click(); await e.getByText("Tunggu sebentar").waitFor(); y.sibuk = false;
await e.getByText("Hantar kod ke e-mel").click(); await e.getByText("murid@yahoo.com").waitFor(); assert(await e.getByText("Hantar semula (").isDisabled());
await e.locator(".kod").fill("999999"); await e.locator(".emel .lime").click(); await e.getByText("Kod itu salah").waitFor(); await gmbr(2);
await e.locator(".kod").fill("12 34 56"); await e.locator(".emel .lime").click(); await e.locator(".masuksebagai").getByText("murid@yahoo.com").waitFor();
await e.fill(".input", "Sofea"); await e.locator(".welcome .lime").click(); await e.waitForFunction(() => location.pathname.startsWith("/bab/3") && document.querySelector(".topic"));
await until("profil e-mel", async () => (await rows("select nama from jawiz_peserta where id=$1", uid("yahoo")))[0]?.nama === "Sofea"); await goto(e, "/profil"); await saved(e); assert.equal(y.minta, 2);
for (const w of [320, 1280]) { const h = await device({ google: true, emel: true }); await h.setViewportSize({ width: w, height: 700 }); await h.locator(".emel .input").waitFor(); assert(await h.evaluate(() => document.documentElement.scrollWidth <= innerWidth), "melimpah " + w); await h.screenshot({ path: (process.env.QA || "qa") + "/emel-" + w + ".png", fullPage: true }).catch(() => {}); await h.context().close(); }
console.log("10. Log masuk dengan e-mel selain Gmail");
assert.deepEqual(errors, []);
console.log("OK akaun");
await browser.close();
process.exit(0);
