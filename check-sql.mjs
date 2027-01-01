// Menguji supabase.sql dalam Postgres setempat (PGlite) dengan tiruan skema auth dan storage Supabase.
import { PGlite } from "@electric-sql/pglite";
import fs from "node:fs";
import assert from "node:assert/strict";
const db = new PGlite();
await db.exec(`create role anon; create role authenticated;
create schema auth; create schema storage;
create table auth.users(id uuid primary key, email text, last_sign_in_at timestamptz);
create table storage.buckets(id text primary key,name text,public boolean,allowed_mime_types text[]);
create function auth.jwt() returns jsonb language sql stable as $$ select coalesce(nullif(current_setting('request.jwt.claims',true),''),'{}')::jsonb $$;
create function auth.uid() returns uuid language sql stable as $$ select (auth.jwt()->>'sub')::uuid $$;
grant usage on schema auth, public to anon, authenticated;
alter default privileges in schema public grant all on tables to anon, authenticated;
alter default privileges in schema public grant execute on functions to anon, authenticated;`);
const id = (n) => `00000000-0000-0000-0000-00000000000${n}`;
await db.query("insert into auth.users values($1)", [id(9)]); // wujud sebelum jadual dibuat
const sql = fs.readFileSync("supabase.sql", "utf8");
await db.exec(sql);
await db.exec(sql); // mesti selamat dijalankan dua kali
for (const n of [1, 2]) await db.query("insert into auth.users values($1,$2)", [id(n), n + "@example.com"]);
const as = async (n, q, args = []) => {
  await db.exec("reset role");
  await db.query("select set_config('request.jwt.claims',$1,false)", [n ? JSON.stringify({ sub: id(n) }) : ""]);
  await db.exec("set role " + (n ? "authenticated" : "anon"));
  try {
    return (await db.query(q, args)).rows;
  } finally {
    await db.exec("reset role");
  }
};
const put = (n, k, v, owner = n) =>
  as(n, "insert into jawiz_progress(owner,activity,value) values($1,$2,$3) on conflict(owner,activity) do update set value=excluded.value", [id(owner), k, JSON.stringify(v)]);
const log = (n) => as(n, "select * from jawiz_sejarah order by id");

assert.equal((await db.query("select * from jawiz_peserta")).rows.length, 3);
await put(1, "profile", { name: "Aina", watak: 2 });
const [me] = await as(1, "select * from jawiz_peserta");
assert.equal(me.nama, "Aina"); assert.equal(me.watak, 2);
await put(1, "profile", { name: "  ", watak: 77 });
assert.equal((await as(1, "select * from jawiz_peserta"))[0].nama, "Aina");
await put(1, "profile", { name: "Nama yang terlalu panjang" });
assert.equal((await as(1, "select * from jawiz_peserta"))[0].nama.length, 15);
console.log("1. Peserta dibuat sendiri dan profil dikemas kini");

const main = { id: 5, mode: "tarik-tali", hits: 4, total: 5, stars: 2, dapat: 2, tries: 1, date: Date.now() - 36e5 };
await put(1, "tarik-tali5", main);
await put(1, "tarik-tali5", main); // hantar semula tidak menambah catatan
await put(1, "tarik-tali5", { ...main, stars: 1, dapat: 1, hits: 2, tries: 2 });
await put(1, "baca5-0", true); await put(1, "baca5-0", true);
await put(1, "kuiz22", { id: 22, mode: "kuiz", hits: 6, total: 6, stars: 3, dapat: 3, tries: 1, date: "bukan nombor" });
await put(1, "tekap9", true); await put(1, "hari", { d: "2026-12-22", streak: 1 });
const h = await log(1);
assert.deepEqual(h.map((x) => [x.jenis, x.bab, x.topik, x.aktiviti, x.betul, x.bintang]), [
  ["main", 5, null, "tarik-tali", 4, 2], ["main", 5, null, "tarik-tali", 2, 1], ["baca", 5, 1, "baca", null, null], ["kuiz", 22, null, "kuiz", 6, 3], ["main", 9, null, "tekap", null, null]]);
assert(Date.now() - h[0].masa > 35e5);
const [g] = await as(1, "select value from jawiz_progress where activity='tarik-tali5'");
assert.equal(g.value.stars, 2); assert.equal(g.value.tries, 2); assert.equal(g.value.hits, 2);
for (const k of ["kuiz23", "kuiz0", "x", "DROP", "baca5", "main 5"]) await assert.rejects(put(1, k, true), /check constraint/);
await assert.rejects(put(1, "last", { x: Array.from({ length: 900 }, () => Math.random()) }), /check constraint/);
console.log("2. Setiap aktiviti dicatat dan bintang tidak menurun");
// Anak kedua dalam akaun yang sama: rekod berasingan, profil pertama tidak berubah
const sebelum = JSON.stringify(await as(1, "select * from jawiz_progress where activity !~ '^k[0-9]' order by activity")), nama1 = (await as(1, "select nama from jawiz_peserta"))[0].nama;
await put(1, "k2.profile", { name: "Adik", watak: 3 }); await put(1, "k2.kuiz22", { id: 22, mode: "kuiz", hits: 2, total: 6, stars: 1, dapat: 1, tries: 1, date: Date.now() }); await put(1, "k2.baca1-0", true); await put(1, "k2.hari", { d: "2027-01-01" }); await put(1, "k3.profile", { name: "Kecil" }); await put(1, "k3.baca1-0", true);
assert.equal(JSON.stringify(await as(1, "select * from jawiz_progress where activity !~ '^k[0-9]' order by activity")), sebelum); assert.equal((await as(1, "select nama from jawiz_peserta"))[0].nama, nama1);
assert.deepEqual((await as(1, "select anak,jenis,betul from jawiz_sejarah where anak>1 order by id")).map((x) => [x.anak, x.jenis, x.betul]), [[2, "kuiz", 2], [2, "baca", null], [3, "baca", null]]);
for (const k of ["k1.profile", "k0.kuiz1", "k100.kuiz1", "k2.kuiz23", "k2.k3.kuiz1", "k2."]) await assert.rejects(put(1, k, true), /check constraint/);
await put(1, "k2.profile", { hapus: Date.now() }); await put(1, "k2.profile", { name: "Adik" }); await put(1, "k2.baca1-1", true); // peranti lama tidak menghidupkan semula
assert.deepEqual((await as(1, "select activity from jawiz_progress where activity like 'k%' and activity ~ '^k[0-9]' order by 1")).map((x) => x.activity), ["k2.profile", "k3.baca1-0", "k3.profile"]);
assert.deepEqual((await as(1, "select anak from jawiz_sejarah where anak>1")).map((x) => x.anak), [3]); assert.equal((await log(1)).filter((x) => x.anak === 1).length, 5);
await as(1, "delete from jawiz_progress where activity ~ '^k[0-9]'"); await db.exec("delete from jawiz_sejarah where anak>1");
console.log("2b. Anak lain dalam akaun yang sama: rekod berasingan, padam tidak menyentuh anak lain");

for (const t of ["peserta", "progress", "sejarah"]) {
  assert.equal((await as(2, `select * from jawiz_${t}`)).length, t === "peserta" ? 1 : 0);
  await assert.rejects(as(0, `select * from jawiz_${t}`), /permission denied/);
}
await assert.rejects(put(2, "kuiz1", true, 1), /row-level security/);
await as(2, "delete from jawiz_progress"); assert.equal((await as(1, "select * from jawiz_progress")).length, 6);
await assert.rejects(as(1, "update jawiz_peserta set nama='X'"), /permission denied/);
await assert.rejects(as(1, "insert into jawiz_sejarah(owner,jenis,bab,aktiviti) values($1,'kuiz',1,'kuiz')", [id(1)]), /permission denied/);
for (const v of ["laporan_peserta", "laporan_bab"]) await assert.rejects(as(1, "select * from jawiz_dalaman." + v), /permission denied/);
await as(0, "select * from jawiz_video");
await assert.rejects(as(1, "insert into jawiz_video values(1,0,'https://x')"), /permission denied/);
console.log("3. Peserta lain dan pelawat tidak boleh melihat atau mengubah rekod");

const [r] = (await db.query("select * from jawiz_dalaman.laporan_peserta where id=$1", [id(1)])).rows;
assert.deepEqual([r.emel, +r.topik_dibaca, r.bintang, +r.pelekat, +r.kali_main, +r.kali_kuiz, +r.purata_kuiz], ["1@example.com", 1, 5, 1, 3, 1, 100]);
const bab = (await db.query("select * from jawiz_dalaman.laporan_bab")).rows;
assert.equal(bab.length, 22); assert.equal(+bab[4].peserta, 1);
await assert.rejects(as(0, "select jawiz_padam_akaun()"), /permission denied/);
await as(1, "select jawiz_padam_akaun()").catch((e) => { if (!/auth/.test(e.message)) throw e; });
assert.equal((await db.query("select * from auth.users where id=$1", [id(1)])).rows.length, 0);
for (const t of ["peserta", "progress", "sejarah"]) assert.equal((await db.query(`select * from jawiz_${t} where ${t === "peserta" ? "id" : "owner"}=$1`, [id(1)])).rows.length, 0);
assert.equal((await db.query("select * from auth.users where id=$1", [id(2)])).rows.length, 1);
// Sesi kata laluan ditolak; Google dan kod e-mel diterima
for (const [cara, boleh] of [["otp", true], ["oauth", true], ["password", false]]) {
  await db.query("select set_config('request.jwt.claims',$1,false)", [JSON.stringify({ sub: id(2), amr: [{ method: cara, timestamp: 1 }] })]); await db.exec("set role authenticated");
  const akses = (await db.query("select jawiz_akses() a")).rows[0].a, tulis = await db.query("insert into jawiz_progress(owner,activity,value) values($1,'baca2-0','true') on conflict(owner,activity) do update set value=excluded.value", [id(2)]).then(() => true, () => false);
  await db.exec("reset role"); assert.deepEqual([akses, tulis], [boleh, boleh], cara);
}
console.log("4. Laporan pemilik dan padam akaun sendiri");
process.exit(0);
