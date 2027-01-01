// Sambungan Supabase. Tetapan dibaca daripada public/config.js atau .env.local.
const cfg = window.JAWIZ_CONFIG || {};
const url = cfg.supabaseUrl || import.meta.env.VITE_SUPABASE_URL;
const key = cfg.supabaseKey || import.meta.env.VITE_SUPABASE_ANON_KEY;
export const enabled = !!(url && key);
// JawiZ hanya untuk akaun Google. Untuk membuka semula mod tetamu, letak tetamu: true dalam public/config.js.
export const wajibAkaun = enabled && !cfg.tetamu;
export const client = enabled
  ? import("@supabase/supabase-js").then((m) =>
      m.createClient(url, key, { auth: { flowType: "pkce" } }),
    )
  : null;
const ok = ({ data, error }) => {
  if (error) throw error;
  return data;
};
// Butang Google dan ruang e-mel muncul sendiri sebaik sahaja kaedahnya dihidupkan dalam Supabase.
// Jawapan terakhir disimpan supaya halaman pertama tidak bertukar rupa semasa memuat.
export const caraLast = () => ({
  google: enabled && localStorage["jawiz.google"] === "1",
  emel: enabled && localStorage["jawiz.emel"] === "1",
});
export async function caraMasuk() {
  if (!enabled) return caraLast();
  try {
    const r = await fetch(url + "/auth/v1/settings", {
      headers: { apikey: key },
      signal: AbortSignal.timeout(6000),
    });
    const { external } = await r.json();
    localStorage["jawiz.google"] = external.google ? "1" : "0";
    localStorage["jawiz.emel"] = external.email ? "1" : "0";
  } catch {
    // tiada jawapan: guna keadaan terakhir
  }
  return caraLast();
}
// Selepas log masuk, peserta kembali ke halaman yang dibuka tadi.
export async function login(path = "") {
  if (path) sessionStorage.selepas = path;
  ok(
    await (
      await client
    ).auth.signInWithOAuth({
      provider: "google",
      options: {
        redirectTo: location.origin + "/",
        queryParams: { prompt: "select_account" },
      },
    }),
  );
}
// Log masuk dengan mana-mana e-mel: Supabase menghantar kod, tiada kata laluan. E-mel yang sama dengan akaun Google membuka akaun yang sama.
export const hantarKod = async (email) =>
  ok(await (await client).auth.signInWithOtp({ email, options: { shouldCreateUser: true } }));
export const sahkanKod = async (email, token) =>
  ok(await (await client).auth.verifyOtp({ email, token, type: "email" }));
export const logout = async () => {
  delete sessionStorage["jawiz.anak"];
  return (await client).auth.signOut({ scope: "local" });
};
// Tanpa Internet, sesi yang tamat tempoh tidak dapat disegarkan. Akaun pada peranti ini masih dikenali.
function tersimpan() {
  try {
    const k = Object.keys(localStorage).find((x) => /^sb-.*-auth-token$/.test(x));
    return (k && JSON.parse(localStorage[k]).user) || null;
  } catch {
    return null;
  }
}
// Akaun semasa { id, email, nama } atau null
export async function currentAccount() {
  // Di luar talian, getSession menunggu lama untuk menyegarkan sesi, jadi akaun tersimpan dipakai terus
  const { data } = navigator.onLine ? await (await client).auth.getSession() : {};
  const u = data?.session?.user || tersimpan();
  if (!u) return null;
  const m = u.user_metadata || {};
  return {
    id: u.id,
    email: u.email,
    nama: (m.given_name || m.full_name || m.name || "").trim().split(/\s+/)[0].slice(0, 15),
  };
}
export async function loadCloud(a) {
  const rows = ok(
    await (await client).from("jawiz_progress").select("activity,value").eq("owner", a.id),
  );
  // "last" tanpa bab hanyalah tanda hadir, bukan tempat terakhir belajar
  return Object.fromEntries(rows.filter((r) => r.activity !== "last" || r.value?.id).map((r) => [r.activity, r.value]));
}
// Tanda hadir untuk dashboard cikgu. Ditumpang pada "last" supaya waktu aktif berubah tanpa menambah sejarah.
export async function hadir(a, last) {
  ok(await (await client).from("jawiz_progress").upsert([{ owner: a.id, activity: "last", value: { ...last, h: Date.now() } }]));
}
export async function saveCloud(a, items) {
  const rows = Object.entries(items).map(([activity, value]) => ({
    owner: a.id,
    activity,
    value,
  }));
  if (rows.length) ok(await (await client).from("jawiz_progress").upsert(rows));
}
// Profil adik-beradik muncul sendiri sebaik sahaja pangkalan data menyokongnya (lajur anak dalam jawiz_sejarah).
// Tanpa semakan ini, rekod profil baharu ditolak dan menghalang kemajuan lain daripada dihantar.
export const profilLast = () => wajibAkaun && localStorage["jawiz.profil"] === "1";
export async function profilSedia() {
  if (!profilLast()) {
    const { error } = await (await client).from("jawiz_sejarah").select("anak").limit(1);
    if (!error) localStorage["jawiz.profil"] = "1";
  }
  return profilLast();
}
// Padam akaun dan semua rekod peserta, di awan dan pada peranti ini
export async function removeAccount(a) {
  ok(await (await client).rpc("jawiz_padam_akaun"));
  for (const k of Object.keys(localStorage))
    if (["jawiz." + a.id, "jawiz.antri." + a.id].includes(k) || k.startsWith("pic." + a.id)) localStorage.removeItem(k);
  await logout();
}
// Akses boleh ditutup mengikut e-mel dalam dashboard. Jawapan terakhir disimpan supaya kekal tertutup di luar talian.
export const tertutup = (a) => localStorage["jawiz.sekat." + a.id] === "1";
// null: tiada jawapan, jadi keadaan terakhir pada peranti dipakai
export async function semakAkses(a) {
  const { data, error } = await (await client).rpc("jawiz_akses");
  if (error) return null;
  if (data === false) localStorage["jawiz.sekat." + a.id] = "1";
  else localStorage.removeItem("jawiz.sekat." + a.id);
  return data !== false;
}
