// Laporan dibaca terus daripada Supabase tanpa log masuk. Sekat akses pula memerlukan log masuk Google cikgu,
// dan disemak semula oleh pangkalan data pada setiap panggilan.
const cfg = window.JAWIZ_CONFIG, simpanan = "sb-" + new URL(cfg.supabaseUrl).hostname.split(".")[0] + "-auth-token", pulang = () => /[?&](code|error)=/.test(location.search);
export const contoh = {
  get on() { return sessionStorage.contoh === "1"; },
  mula() { sessionStorage.contoh = "1"; },
  tamat() { delete sessionStorage.contoh; },
};
// Pustaka log masuk hanya dimuat apabila diperlukan
let db;
const sambung = () => (db ||= new Promise((ok, gagal) => {
  const s = document.createElement("script");
  s.src = "/js/vendor/supabase.js";
  s.onload = () => ok(window.supabase.createClient(cfg.supabaseUrl, cfg.supabaseKey, { auth: { flowType: "pkce" } }));
  s.onerror = () => { db = null; s.remove(); gagal(new Error("Pustaka log masuk tidak dapat dimuat")); };
  document.head.append(s);
}));
export async function sesi() {
  if (contoh.on || (!localStorage[simpanan] && !pulang())) return null;
  const { data } = await (await sambung()).auth.getSession();
  if (pulang()) history.replaceState(null, "", location.pathname);
  return data.session;
}
export async function masuk() {
  const { error } = await (await sambung()).auth.signInWithOAuth({ provider: "google", options: { redirectTo: location.origin + "/akses", queryParams: { prompt: "select_account" } } });
  if (error) throw error;
}
export const keluar = async () => (await sambung()).auth.signOut({ scope: "local" });
// Adakah murid boleh masuk dengan kod e-mel (Yahoo, Outlook dan lain-lain)? Ikut suis Email dalam Supabase.
export const kodEmel = async () =>
  contoh.on || fetch(cfg.supabaseUrl + "/auth/v1/settings", { headers: { apikey: cfg.supabaseKey } }).then((r) => r.json()).then((x) => !!x.external?.email).catch(() => false);
export async function panggil(nama, args = {}) {
  if (contoh.on) return (await import("./contoh.js")).jawab(nama, args);
  const s = await sesi().catch(() => null), kepala = { apikey: cfg.supabaseKey, "Content-Type": "application/json" };
  if (s) kepala.Authorization = "Bearer " + s.access_token;
  const r = await fetch(cfg.supabaseUrl + "/rest/v1/rpc/jawiz_dash_" + nama, { method: "POST", headers: kepala, body: JSON.stringify(args) });
  const teks = await r.text(), data = teks ? JSON.parse(teks) : null;
  if (!r.ok) throw Object.assign(new Error(data?.message), { code: data?.code });
  return data;
}
