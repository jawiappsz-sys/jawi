// Laporan dibaca terus daripada Supabase tanpa log masuk. Pangkalan data hanya membuka lima laporan baca.
const cfg = window.JAWIZ_CONFIG;
export const contoh = {
  get on() { return sessionStorage.contoh === "1"; },
  mula() { sessionStorage.contoh = "1"; },
  tamat() { delete sessionStorage.contoh; },
};
export async function panggil(nama, args = {}) {
  if (contoh.on) return (await import("./contoh.js")).jawab(nama, args);
  const r = await fetch(cfg.supabaseUrl + "/rest/v1/rpc/jawiz_dash_" + nama, { method: "POST", headers: { apikey: cfg.supabaseKey, "Content-Type": "application/json" }, body: JSON.stringify(args) });
  const data = await r.json();
  if (!r.ok) throw Object.assign(new Error(data?.message), { code: data?.code });
  return data;
}
