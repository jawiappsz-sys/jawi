// Menguji supabase.sql dalam Postgres setempat (PGlite) dengan tiruan skema auth dan storage Supabase.
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import fs from "node:fs";
import assert from "node:assert/strict";
const db = new PGlite({ extensions: { pgcrypto } });
await db.exec(`create role anon; create role authenticated;
create schema auth; create schema storage;
create table auth.users(id uuid primary key);
create table storage.buckets(id text primary key,name text,public boolean,allowed_mime_types text[]);
create function auth.jwt() returns jsonb language sql stable as $$ select coalesce(nullif(current_setting('request.jwt.claims',true),''),'{}')::jsonb $$;
create function auth.uid() returns uuid language sql stable as $$ select (auth.jwt()->>'sub')::uuid $$;
grant usage on schema auth, public to anon, authenticated;
alter default privileges in schema public grant all on tables to anon, authenticated;
alter default privileges in schema public grant execute on functions to anon, authenticated;`);
const sql = fs.readFileSync("supabase.sql", "utf8");
await db.exec(sql);
await db.exec(sql); // mesti selamat dijalankan dua kali
const id = (n) => `00000000-0000-0000-0000-00000000000${n}`;
for (const n of [1, 2, 3, 4]) await db.query("insert into auth.users values($1)", [id(n)]);
const as = async (n, anonymous, q, args = []) => {
  await db.exec("reset role");
  await db.query("select set_config('request.jwt.claims',$1,false)", [
    n ? JSON.stringify({ sub: id(n), is_anonymous: anonymous }) : "",
  ]);
  await db.exec("set role " + (n ? "authenticated" : "anon"));
  try {
    return (await db.query(q, args)).rows;
  } finally {
    await db.exec("reset role");
  }
};
const guru = (q, a) => as(1, false, q, a),
  lain = (q, a) => as(2, false, q, a),
  murid = (q, a) => as(3, true, q, a),
  asing = (q, a) => as(4, true, q, a);
const [{ k: kod }] = await guru("select jawiz_buat_kelas('3 Bestari') k");
assert.match(kod, /^[A-Z2-9]{6}$/);
const [kelas] = await guru("select * from jawiz_kelas");
const [{ p: pin }] = await guru("select jawiz_tambah_murid($1,'Aina') p", [kelas.id]);
assert.match(pin, /^\d{4}$/);
await assert.rejects(guru("select jawiz_tambah_murid($1,'aina')", [kelas.id]), /jawiz_murid_nama/);
await assert.rejects(lain("select jawiz_tambah_murid($1,'X')", [kelas.id]), /Bukan kelas/);
await assert.rejects(murid("select jawiz_buat_kelas('x')"), /Akaun guru/);
await assert.rejects(guru("select pin_hash from jawiz_murid"), /permission denied/);
for (const t of ["kelas", "murid", "sesi", "rekod"])
  await assert.rejects(as(0, false, "select id from jawiz_" + t), /permission denied|does not exist/);
await assert.rejects(as(0, false, "select jawiz_masuk('A','B','1')"), /permission denied/);
assert.equal((await lain("select * from jawiz_kelas")).length, 0);
assert.equal((await lain("select id from jawiz_murid")).length, 0);
console.log("1. Kelas, PIN dan pemisahan guru");
const masuk = (f, p, n = " AINA ") =>
  f("select jawiz_masuk($1,$2,$3) r", [kod.toLowerCase(), n, p]).then((r) => r[0].r);
const salah = pin === "0000" ? "1111" : "0000";
assert.equal((await masuk(murid, salah)).ok, false);
const r = await masuk(murid, pin);
assert.equal(r.ok, true);
assert.equal(r.murid.nama, "Aina");
assert.equal((await murid("select jawiz_saya() s"))[0].s.kelas, "3 Bestari");
const m = r.murid.id;
const tulis = "insert into jawiz_rekod values($1,'baca1-0','true') on conflict(murid,activity) do update set value=excluded.value";
await murid(tulis, [m]);
await murid(tulis, [m]);
await assert.rejects(asing(tulis, [m]), /row-level security/);
await assert.rejects(guru(tulis, [m]), /row-level security/);
assert.equal((await asing("select * from jawiz_rekod")).length, 0);
assert.equal((await lain("select * from jawiz_rekod")).length, 0);
assert.equal((await guru("select * from jawiz_rekod")).length, 1);
await assert.rejects(murid("insert into jawiz_sesi values($1,$2)", [id(3), m]), /permission denied/);
console.log("2. Log masuk murid dan pemisahan rekod");
for (let i = 0; i < 5; i++) assert.equal((await masuk(asing, salah)).sebab, "salah");
assert.equal((await masuk(asing, pin)).sebab, "kunci");
await assert.rejects(lain("select jawiz_pin_baharu($1)", [m]), /Bukan murid/);
const [{ p: pin2 }] = await guru("select jawiz_pin_baharu($1) p", [m]);
assert.equal((await murid("select jawiz_saya() s"))[0].s, null);
assert.equal((await murid("select * from jawiz_rekod")).length, 0);
assert.equal((await masuk(murid, pin2)).ok, true);
await lain("delete from jawiz_murid where id=$1", [m]);
assert.equal((await guru("select id from jawiz_murid")).length, 1);
await guru("delete from jawiz_murid where id=$1", [m]);
assert.equal((await guru("select * from jawiz_rekod")).length, 0);
console.log("3. Kunci selepas 5 PIN salah, PIN baharu dan buang murid");
await guru("insert into jawiz_progress values($1,'last','{}')", [id(1)]);
assert.equal((await lain("select * from jawiz_progress")).length, 0);
await as(0, false, "select * from jawiz_video");
await assert.rejects(guru("insert into jawiz_video values(1,0,'https://x')"), /permission denied/);
console.log("4. Rekod akaun ibu bapa dan video");
process.exit(0);
