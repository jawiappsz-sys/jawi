// Sambungan Supabase. Setiap laporan disemak semula oleh pangkalan data: hanya cikgu berdaftar dibenarkan.
const cfg = window.JAWIZ_CONFIG;
let db;
const sambung = () => (db ||= window.supabase.createClient(cfg.supabaseUrl, cfg.supabaseKey, { auth: { flowType: "pkce" } }));
export const contoh = {
  get on() { return sessionStorage.contoh === "1"; },
  mula() { sessionStorage.contoh = "1"; },
  tamat() { delete sessionStorage.contoh; },
};
export async function panggil(nama, args = {}) {
  if (contoh.on) return (await import("./contoh.js")).jawab(nama, args);
  const { data, error } = await sambung().rpc("jawiz_dash_" + nama, args);
  if (error) throw error;
  return data;
}
export async function sesi() {
  const { data } = await sambung().auth.getSession();
  if (/[?&](code|error)=/.test(location.search)) history.replaceState(null, "", location.pathname);
  return data.session;
}
export async function googleSedia() {
  try {
    const r = await fetch(cfg.supabaseUrl + "/auth/v1/settings", { headers: { apikey: cfg.supabaseKey } });
    return !!(await r.json()).external.google;
  } catch {
    return false;
  }
}
export async function masuk() {
  const { error } = await sambung().auth.signInWithOAuth({ provider: "google", options: { redirectTo: location.origin + "/", queryParams: { prompt: "select_account" } } });
  if (error) throw error;
}
export const keluar = () => sambung().auth.signOut({ scope: "local" });
