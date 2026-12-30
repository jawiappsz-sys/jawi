// Sebutan: rakaman suara, bukan suara peranti.
// Nama 37 huruf Jawi dan lam alif: rakaman di public/huruf, bukan suara peranti,
// supaya dal, zal, ro dan huruf lain disebut sama pada semua telefon dan tablet.
import { huruf } from "./huruf";
import { cakap } from "./muzik";
import suku from "./suku.json";
let ac, src, giliran = 0;
const simpan = {};
const pecah = (teks) => (teks || "").trim().split(/\s+/).map((x) => huruf[x]?.bunyi);
// Rakaman suku kata dan perkataan di public/suku. Nama fail daripada ejaan Rumi, contohnya "bé" -> be1, "sayur-sayuran" -> sayursayuran
const ada = new Set(suku);
export const namaFail = (rumi) => {
  const s = (rumi || "").normalize("NFC").trim();
  if (/^[A-Z]$/.test(s)) return "abjad-" + s.toLowerCase();
  return s
    .toLowerCase()
    .replace(/é/g, "e1")
    .replace(/\(.*?\)/g, "")
    .replace(/(\p{L})-(?=\p{L})/gu, "$1")
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
};
export const adaSuku = (rumi) => ada.has(namaFail(rumi));
// Benar jika teks hanya mengandungi nama huruf tunggal, contohnya "د" atau "س ش"
export const adaBunyi = (teks) => pecah(teks).every(Boolean);
const muat = (nama) =>
  (simpan[nama] ||= fetch(nama + ".m4a")
    .then((r) => (r.ok ? r.arrayBuffer() : Promise.reject(r.status)))
    .then((b) => new Promise((ya, tidak) => ac.decodeAudioData(b, ya, tidak)))
    .catch((e) => {
      delete simpan[nama]; // cuba lagi pada ketikan seterusnya
      throw e;
    }));
export function senyap() {
  giliran++;
  try {
    src?.stop();
  } catch {}
  if (src) cakap(false);
  src = null;
}
export const sebutHuruf = (teks) => main(pecah(teks).filter(Boolean).map((x) => "/huruf/" + x));
export const sebutSuku = (rumi) => main(["/suku/" + namaFail(rumi)]);
async function main(fail) {
  senyap();
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC || localStorage.mute === "1") return;
  ac ||= new AC();
  ac.resume().catch(() => {});
  const saya = giliran;
  try {
    const klip = fail.map(muat);
    for (const k of klip) {
      const buffer = await k;
      if (saya !== giliran) return;
      cakap(true);
      src = ac.createBufferSource();
      src.buffer = buffer;
      src.connect(ac.destination);
      const tamat = new Promise((ya) => (src.onended = ya));
      src.start();
      window.JAWIZ_SEBUT = (window.JAWIZ_SEBUT || 0) + 1; // dibaca oleh check-tulis.mjs
      await tamat;
      if (saya !== giliran) return;
    }
  } catch {} // luar talian dan belum disimpan
  if (saya === giliran) {
    src = null;
    cakap(false);
  }
}
