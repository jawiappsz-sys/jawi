// Menguji akses dan laporan dashboard dalam Postgres setempat.
import { PGlite } from "@electric-sql/pglite";
import fs from "node:fs";
import assert from "node:assert/strict";
const db = new PGlite();
await db.exec(`create role anon; create role authenticated; create schema auth; create schema storage;
create table auth.users(id uuid primary key, email text, email_confirmed_at timestamptz default now(), last_sign_in_at timestamptz);
create table auth.sessions(id uuid primary key default gen_random_uuid(), user_id uuid references auth.users(id) on delete cascade, user_agent text);
create table storage.buckets(id text primary key,name text,public boolean,allowed_mime_types text[]);
create function auth.uid() returns uuid language sql stable as $$ select nullif(current_setting('request.sub',true),'')::uuid $$;
grant usage on schema auth, public to anon, authenticated;
alter default privileges in schema public grant execute on functions to anon, authenticated;`);
for (const f of ["supabase.sql", "supabase-dashboard.sql", "supabase-dashboard.sql", "supabase.sql"]) await db.exec(fs.readFileSync(f, "utf8"));
const id = (n) => `00000000-0000-0000-0000-00000000000${n}`;
await db.exec("insert into jawiz_dalaman.cikgu(emel,utama) values('utama@example.com',true)");
for (const [n, e] of [[1, "Utama@example.com"], [2, "biasa@example.com"], [3, "aina@example.com"], [4, "danish@example.com"]]) await db.query("insert into auth.users(id,email) values($1,$2)", [id(n), e]);
await db.query("insert into auth.users values($1,'palsu@example.com',null)", [id(5)]);
const as = async (n, q, a = []) => {
  await db.query("select set_config('request.sub',$1,false)", [n ? id(n) : ""]);
  await db.exec("set role " + (n ? "authenticated" : "anon"));
  try { return (await db.query(q, a)).rows; } finally { await db.exec("reset role"); }
};
const call = async (n, f, ...a) => (await as(n, `select ${f}(${a.map((_, i) => "$" + (i + 1))}) r`, a))[0].r;
const put = (n, k, v) => as(n, "insert into jawiz_progress(owner,activity,value) values($1,$2,$3) on conflict(owner,activity) do update set value=excluded.value", [id(n), k, JSON.stringify(v)]);
const ua = "Mozilla/5.0 (Linux; Android 14) AppleWebKit/537.36 Chrome/120 Mobile Safari/537.36";
for (const n of [1, 3, 3, 4]) await db.query("insert into auth.sessions(user_id,user_agent) values($1,$2)", [id(n), ua]);
await put(3, "profile", { name: "Aina", watak: 1 }); await put(3, "baca2-0", true); await put(3, "kuiz2", { mode: "kuiz", hits: 3, total: 6, stars: 1, tries: 1, date: Date.now() });
await put(4, "bola-jawi22", { mode: "bola-jawi", hits: 9, total: 9, stars: 3, tries: 1, date: Date.now() }); await put(1, "baca1-0", true);

const baca = [["jawiz_dash_ringkasan", 14], ["jawiz_dash_peserta"], ["jawiz_dash_seorang", id(3)], ["jawiz_dash_aktiviti", false], ["jawiz_dash_masuk", null], ["jawiz_dash_cikgu"], ["jawiz_dash_catat_eksport"]];
const tulis = [["jawiz_dash_tambah_cikgu", "x@example.com"], ["jawiz_dash_buang_cikgu", "x@example.com"], ["jawiz_dash_padam_peserta", id(4)]];
const sekatan = [["jawiz_dash_akses"], ["jawiz_dash_sekat", ["aina@example.com"]], ["jawiz_dash_buka_sekatan", "aina@example.com"]];
await db.query("insert into jawiz_dalaman.cikgu(emel) values('palsu@example.com')"); // e-mel belum disahkan
for (const [f, ...a] of [...baca, ...tulis, ...sekatan]) {
  await assert.rejects(call(0, f, ...a), /permission denied for function|Akses cikgu/);
  for (const n of [2, 3, 5]) await assert.rejects(call(n, f, ...a), /Akses cikgu/);
}
await assert.rejects(as(0, "select jawiz_dash_saya()"), /permission denied/);
assert.deepEqual(await call(3, "jawiz_dash_saya"), { cikgu: false });
for (const t of ["cikgu", "log_masuk", "log_cikgu", "orang", "tetapan", "sekatan"]) await assert.rejects(as(1, "select * from jawiz_dalaman." + t), /permission denied/);
console.log("1. Pelawat dan peserta biasa ditolak di semua laporan");

assert.deepEqual(await call(1, "jawiz_dash_saya"), { cikgu: true, utama: true, emel: "utama@example.com" }); await call(1, "jawiz_dash_saya");
await db.exec("delete from jawiz_dalaman.cikgu where emel='palsu@example.com'");
const r = await call(1, "jawiz_dash_ringkasan", 7);
assert.deepEqual([r.murid, r.aktif_hari, r.masuk_hari, r.baca, r.main, r.kuiz, r.purata, r.siri.length, r.bab.length], [4, 4, 3, 1, 1, 1, 50, 7, 22]);
assert.deepEqual([r.siri.at(-1).murid, r.bab[1].purata, r.bab[21].main], [2, 50, 1]);
const list = await call(1, "jawiz_dash_peserta"), aina = list.find((x) => x.nama === "Aina");
assert.equal(list.length, 5); assert.deepEqual([aina.topik, aina.bintang, aina.kuiz, aina.purata, aina.masuk], [1, 1, 1, 50, 2]);
assert.equal(list.filter((x) => x.cikgu).length, 1);
const satu = await call(1, "jawiz_dash_seorang", id(3)); assert.equal(satu.sejarah.length, 2); assert.equal(satu.masuk[0].peranti, "Android · Chrome"); assert.equal(satu.kemajuan.kuiz2.hits, 3);
const akt = await call(1, "jawiz_dash_aktiviti", false); assert.equal(akt.length, 3); assert.equal((await call(1, "jawiz_dash_aktiviti", true)).length, 1);
assert.equal((await call(1, "jawiz_dash_aktiviti", false, "kuiz", 2)).length, 1); assert.equal((await call(1, "jawiz_dash_aktiviti", false, null, null, akt[0].masa, akt[0].id)).length, 2);
assert.equal((await call(1, "jawiz_dash_masuk", null)).length, 4);
// Log masuk hari ini dikira aktif walaupun rekod peserta masih lama
await db.query("update jawiz_peserta set aktif=now()-interval '3 days' where id=$1", [id(4)]);
assert.equal((await call(1, "jawiz_dash_ringkasan", 7)).aktif_hari, 4); assert(Date.now() - new Date((await call(1, "jawiz_dash_peserta")).find((x) => x.id === id(4)).aktif) < 6e4);
// Anak kedua Aina dikira sebagai murid sendiri dan tidak mengubah angka Aina
await put(3, "k2.profile", { name: "Adik Aina", watak: 3 }); await put(3, "k2.kuiz2", { mode: "kuiz", hits: 6, total: 6, stars: 3, tries: 1, date: Date.now() }); await put(3, "k3.profile", { hapus: 1 });
const l2 = (await call(1, "jawiz_dash_peserta")).find((x) => x.nama === "Aina"); assert.deepEqual([l2.topik, l2.bintang, l2.pelekat, l2.kuiz, l2.purata], [1, 1, 0, 1, 50]);
assert.deepEqual(l2.anak.map((x) => [x.anak, x.nama, x.topik, x.bintang, x.pelekat, x.purata]), [[2, "Adik Aina", 0, 3, 1, 100]]);
const r2 = await call(1, "jawiz_dash_ringkasan", 7); assert.deepEqual([r2.murid, r2.bab[1].murid], [5, 2]);
const s2 = await call(1, "jawiz_dash_seorang", id(3)); assert.equal(s2.anak.length, 1); assert.equal(s2.sejarah.filter((x) => x.anak === 2).length, 1);
assert((await call(1, "jawiz_dash_aktiviti", false)).some((x) => x.nama === "Adik Aina" && x.anak === 2)); await as(3, "delete from jawiz_progress where activity ~ '^k[0-9]'"); await db.exec("delete from jawiz_sejarah where anak>1");
await assert.rejects(as(1, "select * from jawiz_dalaman.anak"), /permission denied/);
console.log("2. Angka laporan betul");

await call(1, "jawiz_dash_tambah_cikgu", " Biasa@Example.com "); await assert.rejects(call(1, "jawiz_dash_tambah_cikgu", "bukan emel"), /check constraint/);
assert.equal((await call(2, "jawiz_dash_saya")).utama, false); await call(2, "jawiz_dash_peserta");
for (const [f, ...a] of tulis) await assert.rejects(call(2, f, ...a), /Akses cikgu/);
await call(1, "jawiz_dash_buang_cikgu", "utama@example.com"); assert.equal((await call(1, "jawiz_dash_saya")).cikgu, true);
await assert.rejects(call(1, "jawiz_dash_padam_peserta", id(1)), /tidak ditemui/);
await call(1, "jawiz_dash_padam_peserta", id(4)); assert.equal((await call(1, "jawiz_dash_peserta")).length, 4);
await call(1, "jawiz_dash_buang_cikgu", "biasa@example.com"); await assert.rejects(call(2, "jawiz_dash_peserta"), /Akses cikgu/);
assert.deepEqual((await call(1, "jawiz_dash_cikgu")).catatan.map((x) => x.tindakan), ["buang_cikgu", "padam_peserta", "tambah_cikgu", "buka"].flatMap((x) => (x === "tambah_cikgu" ? ["buka", x] : [x])));
console.log("3. Cikgu utama, cikgu biasa dan catatan tindakan");
await db.exec("alter table jawiz_dalaman.log_masuk rename to rosak"); await db.query("insert into auth.sessions(user_id) values($1)", [id(3)]);
console.log("4. Log masuk tetap berjaya walaupun catatan gagal");

// Suis dashboard terbuka: lima laporan baca sahaja, selebihnya kekal tertutup
await db.exec("update jawiz_dalaman.tetapan set terbuka=true"); for (const f of ["supabase-dashboard.sql", "supabase.sql"]) await db.exec(fs.readFileSync(f, "utf8"));
for (const n of [0, 3]) for (const [f, ...a] of baca.slice(0, 5)) assert(await call(n, f, ...a), f);
for (const [f, ...a] of [...baca.slice(5), ...tulis, ...sekatan]) { await assert.rejects(call(0, f, ...a), /permission denied for function/); await assert.rejects(call(3, f, ...a), /Akses cikgu/); }
for (const t of ["public.jawiz_peserta", "public.jawiz_progress", "public.jawiz_sejarah", "jawiz_dalaman.orang", "jawiz_dalaman.tetapan"]) await assert.rejects(as(0, "select * from " + t), /permission denied/);
await assert.rejects(as(0, "update jawiz_dalaman.tetapan set terbuka=true"), /permission denied/);
await db.exec("update jawiz_dalaman.tetapan set terbuka=false"); for (const [f, ...a] of baca.slice(0, 5)) await assert.rejects(call(0, f, ...a), /Akses cikgu/);
console.log("5. Suis terbuka: pelawat hanya membaca laporan; suis mati menutup semula");

// Sekat akses mengikut e-mel, dikuatkuasakan oleh pangkalan data
await db.exec("update jawiz_dalaman.tetapan set terbuka=true; insert into jawiz_dalaman.cikgu(emel) values('biasa@example.com')");
await db.query("insert into auth.users(id,email) values($1,'nur.aina@gmail.com')", [id(6)]); await put(6, "baca1-0", true);
const boleh = (n) => call(n, "jawiz_akses");
assert.equal(await boleh(3), true); await assert.rejects(call(0, "jawiz_akses"), /permission denied/);
assert.deepEqual(await call(2, "jawiz_dash_sekat", [" Aina@Example.com", "NurAina+jawi@gmail.com", "belum@example.com", "belum@example.com", "utama@example.com"]), { disekat: 3, cikgu: 1 });
assert.deepEqual(await call(2, "jawiz_dash_sekat", ["aina@example.com"]), { disekat: 0, cikgu: 0 });
for (const e of [["bukan emel"], [], ["baik@example.com", "x"]]) await assert.rejects(call(1, "jawiz_dash_sekat", e)); // semua atau tiada
assert.deepEqual([await boleh(3), await boleh(6), await boleh(1)], [false, false, true]);
for (const n of [3, 6]) { await assert.rejects(put(n, "baca1-1", true), /row-level security/); assert.equal((await as(n, "select * from jawiz_progress")).length, 0); }
assert((await db.query("select 1 from jawiz_progress where owner=$1", [id(3)])).rows.length > 0); // rekod disimpan
await put(1, "baca1-1", true);
await db.query("insert into auth.users(id,email) values($1,'belum@example.com')", [id(7)]); assert.equal(await boleh(7), false); await assert.rejects(put(7, "baca1-0", true), /row-level security/);
const ak = await call(2, "jawiz_dash_akses"); assert.equal(ak.saya, "biasa@example.com"); assert.equal(ak.utama, false); assert.equal(ak.senarai.filter((x) => x.disekat).length, 3); assert(ak.senarai.every((x) => x.id));
assert.equal((await call(2, "jawiz_dash_peserta")).find((x) => x.id === id(3)).disekat, true); assert.equal((await call(0, "jawiz_dash_peserta")).find((x) => x.id === id(3)).disekat, null);
assert.equal((await call(1, "jawiz_dash_seorang", id(3))).disekat, true); assert.equal((await call(4 - 4, "jawiz_dash_seorang", id(3))).disekat, null);
await db.query("delete from auth.users where id=$1", [id(7)]); assert.equal((await call(1, "jawiz_dash_akses")).senarai.find((x) => x.emel === "belum@example.com").id, null); // padam akaun tidak membuka sekatan
await call(2, "jawiz_dash_buka_sekatan", "nur.aina@gmail.com"); assert.equal(await boleh(6), true); await put(6, "baca1-1", true); assert.equal((await as(6, "select * from jawiz_progress")).length, 2);
for (const f of ["supabase.sql", "supabase-dashboard.sql"]) await db.exec(fs.readFileSync(f, "utf8")); assert.equal(await boleh(3), false); await assert.rejects(put(3, "baca1-1", true), /row-level security/);
console.log("6. Sekat dan buka semula akses: hanya cikgu, berkuat kuasa dalam pangkalan data, rekod disimpan");
process.exit(0);
