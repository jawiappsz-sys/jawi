// Kemajuan pelajar: baca, gabung, giliran penyegerakan dan langkah seterusnya.
import awal from "./awal.json";
import akhir from "./akhir.json";
import { arked } from "./arked";
export const book = [...awal, ...akhir];
export const totalTopics = book.reduce((n, b) => n + b.sections.length, 0);
export function read(k) {
  try {
    return JSON.parse(localStorage.getItem("jawiz." + k)) || {};
  } catch {
    return {};
  }
}
export const store = (k, v) => {
  try {
    localStorage.setItem("jawiz." + k, JSON.stringify(v));
  } catch {
    // storan penuh atau disekat: sesi semasa masih berjalan
    window.dispatchEvent(new CustomEvent("jawiz-pesan", { detail: "Kemajuan tidak dapat disimpan pada peranti ini." }));
  }
};
export const today = (t = Date.now()) => {
  const d = new Date(t);
  return [d.getFullYear(), d.getMonth() + 1, d.getDate()]
    .map((x) => String(x).padStart(2, "0"))
    .join("-");
};
// Beberapa anak dalam satu akaun. Profil pertama memakai kunci asal; anak lain memakai awalan k2. hingga k99.
export const HAD_ANAK = 5;
const ANAK = /^k(\d+)\./;
export const awalan = (n) => (n > 1 ? "k" + n + "." : "");
export const pandang = (semua, n) =>
  Object.fromEntries(
    Object.entries(semua)
      .filter(([k]) => +(ANAK.exec(k)?.[1] || 1) === n)
      .map(([k, v]) => [k.replace(ANAK, ""), v]),
  );
export const senaraiAnak = (semua) =>
  Object.entries(semua)
    .filter(([k, v]) => k.replace(ANAK, "") === "profile" && v && !v.hapus)
    .map(([k, v]) => ({ n: +(ANAK.exec(k)?.[1] || 1), ...v }))
    .sort((a, b) => a.n - b.n);
// Nombor anak yang dipadam tidak digunakan semula
export const nomborBaharu = (semua) =>
  Math.max(1, ...Object.keys(semua).map((k) => +(ANAK.exec(k)?.[1] || 1))) + 1;
// Rekod anak yang sudah dipadam dibuang, kecuali tandanya
export const bersih = (semua) =>
  Object.fromEntries(
    Object.entries(semua).filter(([k]) => {
      const m = ANAK.exec(k);
      return !m || k === m[0] + "profile" || !semua[m[0] + "profile"]?.hapus;
    }),
  );
// Rekod peranti dan awan digabung supaya latihan luar talian tidak hilang.
export function merge(local, cloud) {
  const out = { ...cloud };
  for (const [k, a] of Object.entries(local)) {
    const b = cloud[k],
      pokok = k.replace(ANAK, "");
    if (b == null) out[k] = a;
    else if (a?.mode) {
      const late = (a.date || 0) >= (b.date || 0) ? a : b;
      out[k] = {
        ...late,
        stars: Math.max(a.stars || 0, b.stars || 0),
        tries: Math.max(a.tries || 0, b.tries || 0),
      };
    } else if (pokok === "hari" && a.d > b.d) out[k] = a;
    else if (pokok === "last" && (a.t || 0) > (b.t || 0)) out[k] = a;
  }
  return out;
}
export const diff = (a, b) =>
  Object.fromEntries(
    Object.entries(a).filter(
      ([k, v]) => JSON.stringify(v) !== JSON.stringify(b[k]),
    ),
  );
export const isRead = (data, id, i) => !!data["baca" + id + "-" + i];
export const readCount = (data, c) =>
  c.sections.filter((_, i) => isRead(data, c.id, i)).length;
export const perfect = (data, id) => data["kuiz" + id]?.stars === 3;
export const gamesOf = (data) => Object.values(data).filter((g) => g?.mode);
export const starsOf = (data) =>
  gamesOf(data).reduce((n, g) => n + (g.stars || 0), 0);
export const played = (data, id) =>
  ["cari", "padan", "susun", "tekap", ...arked.map(([k]) => k)].some((m) => !!data[m + id]);
export const spellable = (c) =>
  c.pairs.filter((a) => /^\p{Script=Arabic}{2,}$/u.test(a[1])).length >= 2;
// Bab yang markah kuiznya masih di bawah 60%
export const weakOf = (data) =>
  book.filter((b) => {
    const q = data["kuiz" + b.id];
    return q && q.stars < 3 && q.hits / q.total < 0.6;
  });
// Baca semua topik, main sekali, kemudian kuiz.
export function nextStep(data, c) {
  const i = c.sections.findIndex((_, i) => !isRead(data, c.id, i));
  if (i >= 0) return { kind: "nota", i, label: c.sections[i].title };
  if (!played(data, c.id) && !perfect(data, c.id))
    return { kind: "main", label: "Main satu permainan" };
  if (!perfect(data, c.id)) return { kind: "kuiz", label: "Kuiz bab " + c.id };
  return { kind: "siap", label: "Bab siap!" };
}
// Empat langkah: topik, permainan, kuiz, pelekat
export function chapterPercent(data, c) {
  const n = c.sections.length + 2;
  return Math.round(
    ((readCount(data, c) +
      (played(data, c.id) ? 1 : 0) +
      (perfect(data, c.id) ? 1 : 0)) /
      n) *
      100,
  );
}
export function markDay(old, kind) {
  const d = today(),
    base =
      old?.d === d
        ? old
        : {
            d,
            streak:
              old?.d === today(Date.now() - 864e5) ? (old.streak || 1) + 1 : 1,
          };
  return { ...base, [kind]: true };
}
