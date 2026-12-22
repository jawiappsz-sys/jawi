// Sambungan Supabase. Tetapan dibaca daripada public/config.js atau .env.local.
const cfg = window.JAWIZ_CONFIG || {};
const url = cfg.supabaseUrl || import.meta.env.VITE_SUPABASE_URL;
const key = cfg.supabaseKey || import.meta.env.VITE_SUPABASE_ANON_KEY;
export const enabled = !!(url && key);
export const client = enabled
  ? import("@supabase/supabase-js").then((m) =>
      m.createClient(url, key, { auth: { flowType: "pkce" } }),
    )
  : null;
const ok = ({ data, error }) => {
  if (error) throw error;
  return data;
};
const rpc = async (name, args) => ok(await (await client).rpc(name, args));

// Ibu bapa dan guru: Google
export async function login(to = "") {
  if (to) sessionStorage.selepas = to;
  ok(
    await (
      await client
    ).auth.signInWithOAuth({
      provider: "google",
      options: { redirectTo: location.origin + "/" },
    }),
  );
}
export const logout = async () =>
  (await client).auth.signOut({ scope: "local" });

// Murid: kod kelas + nama + PIN. Sesi tanpa nama diikat kepada murid oleh pangkalan data.
export async function loginMurid(kod, nama, pin) {
  const db = await client;
  const {
    data: { session },
  } = await db.auth.getSession();
  if (session && !session.user.is_anonymous)
    throw Error("Log keluar akaun Google dahulu.");
  if (!session) ok(await db.auth.signInAnonymously());
  const r = await rpc("jawiz_masuk", { p_kod: kod, p_nama: nama, p_pin: pin });
  if (!r.ok)
    throw Error(
      r.sebab === "kunci"
        ? "Terlalu banyak cubaan. Tunggu 10 minit atau minta PIN baharu daripada cikgu."
        : "Kod kelas, nama atau PIN tidak sepadan. Semak kad kamu.",
    );
  return r.murid;
}

// Akaun semasa: { id, jenis: "murid" | "akaun", ... } atau null
export async function currentAccount() {
  const db = await client;
  const {
    data: { session },
  } = await db.auth.getSession();
  if (!session) return null;
  const u = session.user;
  if (!u.is_anonymous) return { id: u.id, jenis: "akaun", email: u.email };
  const m = await rpc("jawiz_saya");
  return m ? { id: "m-" + m.id, jenis: "murid", murid: m } : null;
}
const place = (a) =>
  a.jenis === "murid"
    ? ["jawiz_rekod", "murid", a.murid.id]
    : ["jawiz_progress", "owner", a.id];
export async function loadCloud(a) {
  const [table, col, id] = place(a);
  const rows = ok(
    await (await client).from(table).select("activity,value").eq(col, id),
  );
  return Object.fromEntries(rows.map((r) => [r.activity, r.value]));
}
export async function saveCloud(a, items) {
  const [table, col, id] = place(a);
  const rows = Object.entries(items).map(([activity, value]) => ({
    [col]: id,
    activity,
    value,
  }));
  if (rows.length) ok(await (await client).from(table).upsert(rows));
}

// Ruang guru
export async function loadKelas() {
  const db = await client;
  const kelas = ok(
    await db
      .from("jawiz_kelas")
      .select("id,nama,kod,jawiz_murid(id,nama,jawiz_rekod(activity,value))")
      .order("dibuat"),
  );
  return kelas.map((k) => ({
    ...k,
    murid: k.jawiz_murid
      .map((m) => ({
        id: m.id,
        nama: m.nama,
        data: Object.fromEntries(
          m.jawiz_rekod.map((r) => [r.activity, r.value]),
        ),
      }))
      .sort((a, b) => a.nama.localeCompare(b.nama, "ms")),
  }));
}
export const buatKelas = (nama) => rpc("jawiz_buat_kelas", { p_nama: nama });
export const tambahMurid = (kelas, nama) =>
  rpc("jawiz_tambah_murid", { p_kelas: kelas, p_nama: nama });
export const pinBaharu = (murid) => rpc("jawiz_pin_baharu", { p_murid: murid });
export const buangMurid = async (id) =>
  ok(await (await client).from("jawiz_murid").delete().eq("id", id));
