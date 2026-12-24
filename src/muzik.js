// Muzik latar: satu lagu untuk setiap game bab, dan lagu lebih ringan untuk kuiz, permainan belajar dan nota.
// Fail di public/g/_muzik/.
// Lagu dibuat oleh muzik/*.py; panjang gelung sebenar (saat) ada dalam muzik.json.
import panjang from "./muzik.json";
const SISI = 0.15, // ruang di kedua-dua hujung fail, lihat muzik/enjin.py
  KUAT = 0.42,
  REDUP = 0.38; // bahagian kekuatan yang tinggal semasa skrin keputusan dan semasa perkataan disebut
// Skrin belajar: muzik lebih perlahan daripada game supaya soalan mudah dibaca
const belajar = { cari: "cari-planet", padan: "padan-bintang", susun: "susun-huruf", tekap: "tekap-jawi", nota: "nota-jawi" };
const aras = (slug) => (slug === "nota-jawi" ? 0.2 : slug.startsWith("kuiz-") || Object.values(belajar).includes(slug) ? 0.28 : KUAT);
// Tiga lagu kuiz bergilir ikut bab. null: skrin tanpa muzik (game bab memanggil mainMuzik sendiri)
export const laguSkrin = (p, id) => (p === "kuiz" ? "kuiz-" + (((id - 1) % 3) + 1) : belajar[p] || null);
let ac, gain, now, bercakap = false, giliran = 0, mula = 0;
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
function kuat(s = 0.3) {
  if (now?.src) gain.gain.setTargetAtTime(aras(now.slug) * (now.redup || bercakap ? REDUP : 1), ac.currentTime, s);
}
function segar() {
  if (!ac) return;
  if (now && muzikHidup() && !document.hidden) ac.resume().catch(() => {});
  else if (ac.state === "running") ac.suspend().catch(() => {});
}
// Pelayar hanya membenarkan bunyi selepas sentuhan; dipanggil juga oleh sentuhan di dalam bingkai game
export const sentuh = () => ac?.state !== "running" && segar();
// Suis berubah: sambung atau senyapkan, dan muat turun lagu jika belum pernah dimuat
function semak() {
  if (now && !now.src && !now.muat && muzikHidup()) mainMuzik(now.slug);
  else segar();
}
document.addEventListener("visibilitychange", segar);
addEventListener("jawiz-bunyi", semak);
addEventListener("storage", (e) => (e.key === "muzik" || e.key === "mute") && semak());
addEventListener("online", () => now?.gagal && semak());
export const dengarSuis = (f) => {
  const acara = ["jawiz-bunyi", "storage"];
  acara.forEach((n) => addEventListener(n, f));
  return () => acara.forEach((n) => removeEventListener(n, f));
};
export async function mainMuzik(slug) {
  const redup = now?.slug === slug && now.redup;
  henti();
  if (!panjang[slug] || !konteks()) return;
  const saya = ++giliran;
  now = { slug, redup };
  segar();
  if (!muzikHidup()) return; // jangan muat turun lagu jika muzik dimatikan
  now.muat = true;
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
    kuat();
  } catch {
    if (saya === giliran) now.gagal = true; // luar talian: game tetap boleh dimain tanpa muzik
  }
  if (saya === giliran) now.muat = false;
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
  kuat(0.5);
}
// Muzik diperlahankan semasa butang "Dengar" menyebut perkataan
export function cakap(ya) {
  bercakap = ya;
  kuat(0.12);
}
export const berbunyi = () => !!now?.src && ac.state === "running";
export function tukarMuzik(hidup) {
  try {
    localStorage.muzik = hidup ? "1" : "0";
    // Bunyi JawiZ sedang dimatikan: menekan "hidupkan muzik" bermaksud mahu mendengar
    if (hidup && localStorage.mute === "1") localStorage.mute = "0";
  } catch {}
  dispatchEvent(new Event("jawiz-bunyi"));
}
// Irama Dewan menyamakan lampu dan Rimau dengan rentak lagu
window.JAWIZ_MUZIK = {
  saat: () => (now?.src && ac.state === "running" ? Math.max(0, ac.currentTime - mula - (ac.outputLatency || 0)) % panjang[now.slug] : null),
  keadaan: () => ({ slug: now?.slug, bunyi: berbunyi(), gagal: !!now?.gagal, jalan: ac?.state === "running", kuat: gain?.gain.value }),
};
