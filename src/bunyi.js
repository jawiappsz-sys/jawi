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
// Fail rakaman bagi satu kad. Nama huruf didahulukan (Ra disebut "ro"), termasuk kad yang memaparkan semua bentuknya (ج جـ ـجـ ـج).
// Kemudian suku kata atau perkataan, dan akhir sekali beberapa nama huruf berturut-turut.
export function rakaman(rumi, jawi) {
  const x = [...new Set((jawi || "").replace(/ـ/g, "").trim().split(/\s+/))], nama = x.map((a) => huruf[a]?.bunyi);
  const semua = nama.every(Boolean) ? nama.map((a) => "/huruf/" + a) : null;
  if (semua && x.length === 1 && huruf[x[0]].nama === rumi) return semua;
  return ada.has(namaFail(rumi)) ? ["/suku/" + namaFail(rumi)] : semua;
}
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
export const sebutKad = (rumi, jawi) => main(rakaman(rumi, jawi) || []);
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
