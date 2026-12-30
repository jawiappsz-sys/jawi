// Sebutan nama 37 huruf Jawi dan lam alif: rakaman di public/huruf, bukan suara peranti,
// supaya dal, zal, ro dan huruf lain disebut sama pada semua telefon dan tablet.
import { huruf } from "./huruf";
import { cakap } from "./muzik";
let ac, src, giliran = 0;
const simpan = {};
const pecah = (teks) => (teks || "").trim().split(/\s+/).map((x) => huruf[x]?.bunyi);
// Benar jika teks hanya mengandungi nama huruf tunggal, contohnya "د" atau "س ش"
export const adaBunyi = (teks) => pecah(teks).every(Boolean);
const muat = (nama) =>
  (simpan[nama] ||= fetch("/huruf/" + nama + ".m4a")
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
export async function sebutHuruf(teks) {
  senyap();
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC || localStorage.mute === "1") return;
  ac ||= new AC();
  ac.resume().catch(() => {});
  const saya = giliran;
  try {
    const klip = pecah(teks).filter(Boolean).map(muat);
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
