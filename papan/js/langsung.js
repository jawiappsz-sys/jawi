// Pemantauan langsung: log masuk baharu disemak setiap 5 saat, halaman disegarkan setiap 15 saat
import { pesan, jam } from "./bantu.js";
import { panggil } from "./api.js";
export const baharu = new Set(); // id log masuk yang muncul semasa dashboard terbuka
export const DALAM_TALIAN = 12e4;
export const dalamTalian = (t) => Date.now() - new Date(t) < DALAM_TALIAN;
const SELANG = 5e3, HALAMAN = 15e3;
let akhir = null, gagal = 0, jadual, berjalan = false;
export function sambung(ada) {
  const el = document.querySelector("[data-langsung]");
  if (!el) return;
  el.classList.toggle("putus", !ada);
  el.querySelector("span").textContent = ada ? "Langsung" : "Terputus";
  if (ada) el.title = "Dikemas kini " + jam(Date.now());
}
const sebut = (x) => (x.nama === "Kawan" ? x.emel : x.nama);
function umum(list) {
  const n = [...new Map(list.map((x) => [x.owner, sebut(x)])).values()].reverse();
  pesan((n.length > 3 ? n.slice(0, 2).join(", ") + " dan " + (n.length - 2) + " lagi" : n.length > 1 ? n.slice(0, -1).join(", ") + " dan " + n.at(-1) : n[0]) + " baru masuk", 7e3);
}
// segarkan(paksa): menyegarkan halaman yang sedang dibuka. umurHalaman(): berapa lama sejak data terakhir.
export function pantau({ segarkan, umurHalaman }) {
  async function denyut() {
    clearTimeout(jadual);
    if (document.hidden || berjalan) return;
    berjalan = true;
    try {
      const l = await panggil("masuk"), baru = akhir == null ? [] : l.filter((x) => x.id > akhir);
      akhir = Math.max(akhir ?? 0, ...l.map((x) => x.id));
      baru.forEach((x) => baharu.add(x.id));
      gagal = 0;
      sambung(true);
      if (baru.length) umum(baru);
      if (baru.length || umurHalaman() > HALAMAN) await segarkan();
    } catch { gagal++; sambung(false); }
    berjalan = false;
    clearTimeout(jadual);
    if (!document.hidden) jadual = setTimeout(denyut, Math.min(SELANG * 2 ** gagal, 3e4));
  }
  document.addEventListener("visibilitychange", denyut);
  addEventListener("online", denyut);
  denyut();
}
