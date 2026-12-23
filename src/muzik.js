// Muzik latar 22 game bab. Satu lagu untuk satu game, fail di public/g/_muzik/.
// Lagu dibuat oleh muzik/*.py; panjang gelung sebenar (saat) ada dalam muzik.json.
import panjang from "./muzik.json";
const SISI = 0.15, // ruang di kedua-dua hujung fail, lihat muzik/enjin.py
  KUAT = 0.42,
  REDUP = 0.16; // semasa skrin keputusan
let ac, gain, now, giliran = 0, mula = 0;
const baca = (k) => {
  try {
    return localStorage[k];
  } catch {
    return undefined;
  }
};
export const muzikHidup = () => baca("muzik") !== "0" && baca("mute") !== "1";
function konteks() {
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!ac && AC) {
    ac = new AC();
    gain = ac.createGain();
    gain.gain.value = 0;
    gain.connect(ac.destination);
  }
  return ac;
}
const kuat = (v, s = 0.3) => gain.gain.setTargetAtTime(v, ac.currentTime, s);
function segar() {
  if (!ac) return;
  if (now && muzikHidup() && !document.hidden) ac.resume().catch(() => {});
  else if (ac.state === "running") ac.suspend().catch(() => {});
}
// Pelayar hanya membenarkan bunyi selepas sentuhan; dipanggil juga oleh sentuhan di dalam bingkai game
export const sentuh = () => ac?.state !== "running" && segar();
document.addEventListener("visibilitychange", segar);
addEventListener("storage", (e) => (e.key === "muzik" || e.key === "mute") && segar());
export async function mainMuzik(slug) {
  henti();
  if (!panjang[slug] || !konteks()) return;
  const saya = ++giliran;
  now = { slug };
  segar();
  if (!muzikHidup()) return; // jangan muat turun lagu jika muzik dimatikan
  try {
    const res = await fetch("/g/_muzik/" + slug + ".m4a");
    if (!res.ok) throw Error(res.status);
    const data = await res.arrayBuffer(),
      buf = await new Promise((ya, tidak) => ac.decodeAudioData(data, ya, tidak));
    if (saya !== giliran) return; // pemain sudah keluar
    const src = ac.createBufferSource();
    src.buffer = buf;
    src.loop = true;
    src.loopStart = SISI;
    src.loopEnd = SISI + panjang[slug];
    src.connect(gain);
    mula = ac.currentTime;
    src.start(0, SISI);
    now.src = src;
    gain.gain.cancelScheduledValues(0);
    gain.gain.value = 0;
    kuat(now.redup ? REDUP : KUAT);
  } catch {
    if (saya === giliran) now.gagal = true; // luar talian: game tetap boleh dimain tanpa muzik
  }
}
export function henti() {
  giliran++;
  try {
    now?.src?.stop();
  } catch {}
  now = null;
  segar();
}
export function redup(ya) {
  if (!now) return;
  now.redup = ya;
  if (now.src) kuat(ya ? REDUP : KUAT, 0.5);
}
export function tukarMuzik(hidup) {
  try {
    localStorage.muzik = hidup ? "1" : "0";
    // Bunyi JawiZ sedang dimatikan: menekan "hidupkan muzik" bermaksud mahu mendengar
    if (hidup && localStorage.mute === "1") {
      localStorage.mute = "0";
      dispatchEvent(new Event("jawiz-bunyi"));
    }
  } catch {}
  if (hidup && now && !now.src) mainMuzik(now.slug);
  else segar();
}
// Irama Dewan menyamakan lampu dan Rimau dengan rentak lagu
window.JAWIZ_MUZIK = {
  saat: () => (now?.src && ac.state === "running" ? Math.max(0, ac.currentTime - mula - (ac.outputLatency || 0)) % panjang[now.slug] : null),
  keadaan: () => ({ slug: now?.slug, bunyi: !!now?.src && ac.state === "running", gagal: !!now?.gagal, jalan: ac?.state === "running", kuat: gain?.gain.value }),
};
