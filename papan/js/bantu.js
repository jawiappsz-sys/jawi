// Templat selamat: setiap nilai dilepaskan (escape) secara automatik kecuali hasil html`` atau raw()
class Selamat extends String {}
export const raw = (s) => new Selamat(s);
const peta = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" };
const nilai = (v) =>
  v == null || v === false ? "" : v instanceof Selamat ? String(v) : Array.isArray(v) ? v.map(nilai).join("") : String(v).replace(/[&<>"']/g, (c) => peta[c]);
export const html = (s, ...v) => raw(s.reduce((a, b, i) => a + nilai(v[i - 1]) + b));

// Masa: sentiasa waktu Malaysia
const z = "Asia/Kuala_Lumpur";
const f = (o) => new Intl.DateTimeFormat("ms-MY", { timeZone: z, ...o });
const fJam = f({ hour: "numeric", minute: "2-digit", hour12: true }), fHari = f({ weekday: "long", day: "numeric", month: "long" }), fTarikh = f({ day: "numeric", month: "short", year: "numeric" }), fPendek = f({ day: "numeric", month: "short", timeZone: "UTC" });
const fKunci = new Intl.DateTimeFormat("en-CA", { timeZone: z });
export const jam = (t) => fJam.format(new Date(t));
export const tarikh = (t) => fTarikh.format(new Date(t));
export const pendek = (h) => fPendek.format(new Date(h + "T00:00:00Z"));
export const kunciHari = (t = Date.now()) => fKunci.format(new Date(t));
export const hariPenuh = (t = Date.now()) => fHari.format(new Date(t));
export const namaHari = (t) => {
  const k = kunciHari(t);
  return k === kunciHari() ? "Hari ini" : k === kunciHari(Date.now() - 864e5) ? "Semalam" : hariPenuh(t);
};
export function lalu(t) {
  if (!t) return "Belum pernah";
  const m = Math.floor((Date.now() - new Date(t)) / 6e4);
  if (m < 1) return "Baru sahaja";
  if (m < 60) return m + " minit lalu";
  // kiraan hari ikut tarikh Malaysia, bukan setiap 24 jam
  const h = Math.round((Date.parse(kunciHari()) - Date.parse(kunciHari(t))) / 864e5);
  if (h < 1 || m < 720) return Math.floor(m / 60) + " jam lalu";
  return h === 1 ? "Semalam" : h < 30 ? h + " hari lalu" : tarikh(t);
}
export const hariLalu = (t) => (Date.now() - new Date(t)) / 864e5;
export const angka = (n) => new Intl.NumberFormat("ms-MY").format(n);
// Kumpul senarai mengikut hari
export function ikutHari(list) {
  const out = [];
  for (const x of list) {
    const k = namaHari(x.masa);
    if (out.at(-1)?.[0] !== k) out.push([k, []]);
    out.at(-1)[1].push(x);
  }
  return out;
}
let undur;
export function pesan(t, lama = 3600) {
  const el = document.getElementById("pesan");
  el.textContent = t;
  el.className = "ada";
  clearTimeout(undur);
  undur = setTimeout(() => (el.className = ""), lama);
}
// Kotak pengesahan. Memulangkan true jika disahkan.
export function sahkan(tajuk, ayat, butang) {
  const d = document.createElement("dialog");
  d.className = "kotak";
  d.innerHTML = html`<img src="/gambar/pose2.webp" width="96" alt=""><h2>${tajuk}</h2><p>${ayat}</p><form method="dialog"><button class="bahaya lebar" value="ya">${butang}</button><button class="lembut lebar" value="" autofocus>Batal</button></form>`;
  document.body.append(d);
  d.showModal();
  return new Promise((ok) => d.addEventListener("close", () => (d.remove(), ok(d.returnValue === "ya"))));
}
