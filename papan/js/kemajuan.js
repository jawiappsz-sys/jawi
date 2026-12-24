// Peratus siap satu bab, sama seperti kiraan dalam aplikasi JawiZ: semua topik + satu permainan + kuiz penuh
import { bab, namaMain } from "./data-bab.js";
const main = Object.keys(namaMain).filter((k) => k !== "kuiz");
export function ikutBab(k) {
  return bab.map((b) => {
    const baca = b.topik.filter((_, i) => k["baca" + b.id + "-" + i]).length,
      game = main.map((m) => k[m + b.id]).filter(Boolean),
      kuiz = k["kuiz" + b.id];
    return {
      ...b, baca, kuiz,
      dimain: game.length > 0,
      bintang: Math.max(0, ...game.map((g) => g.stars || 0)),
      peratus: Math.round(((baca + (game.length ? 1 : 0) + (kuiz?.stars === 3 ? 1 : 0)) / (b.topik.length + 2)) * 100),
    };
  });
}
export const jumlahTopik = bab.reduce((n, b) => n + b.topik.length, 0);
