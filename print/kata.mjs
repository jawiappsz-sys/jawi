// Kamus dan pembantu tulisan Jawi
import fs from "fs";
const K = {};
for (const l of fs.readFileSync(new URL("kamus.txt", import.meta.url), "utf8").split("\n")) {
  if (!l || l[0] === "#") continue;
  const [a, b] = l.split("\t")[0].split("=");
  K[a] = b;
}
export const kamus = K;
// "kereta_api" -> dua kata; "roti:45" -> kata + gambar; "ba=با" -> ejaan terus
export const urai = (x) => {
  let [r, terus] = x.split("=");
  const [kata, lebih] = r.split(/[:@]/);
  return { r: kata.replace(/_/g, " "), j: terus || J(kata.replace(/_/g, " ")), lebih: lebih === undefined ? undefined : +lebih };
};
export const J = (s) => s.split(" ").map((w) => { const j = /^\d+$/.test(w) ? w : K[w.toLowerCase()]; if (!j) throw Error("Tiada dalam kamus: " + w); return j; }).join(" ");
// Ayat penuh. Kata sendi "di" dan "ke" ditulis serangkai dengan kata selepasnya.
export const ayat = (s) => {
  let depan = "", out = [];
  for (const w of s.split(" ")) {
    const m = /^([^.,?!]+)([.,?!]*)$/.exec(w), k = m[1].toLowerCase();
    if (k === "di" || k === "ke") { depan = k === "di" ? "د" : "ک"; continue; }
    let j = J(m[1]);
    if (depan) { j = depan + j.replace(/^ا/, "أ"); depan = ""; }
    out.push(j.replace(/\.$/, m[2] ? "" : ".") + m[2].replace("?", "؟").replace(",", "،"));
  }
  return out.join(" ");
};
export const pecah = (j) => [...j.replace(/ـ/g, "")];
export const HURUF = [["Alif", "ا"], ["Ba", "ب"], ["Ta", "ت"], ["Ta marbutah", "ة"], ["Sa", "ث"], ["Jim", "ج"], ["Ca", "چ"], ["Ha pedas", "ح"], ["Kha", "خ"], ["Dal", "د"], ["Zal", "ذ"], ["Ra", "ر"], ["Zai", "ز"], ["Sin", "س"], ["Syin", "ش"], ["Sad", "ص"], ["Dad", "ض"], ["Ta tebal", "ط"], ["Za", "ظ"], ["Ain", "ع"], ["Ghain", "غ"], ["Nga", "ڠ"], ["Fa", "ف"], ["Pa", "ڤ"], ["Qaf", "ق"], ["Kaf", "ک"], ["Ga", "ݢ"], ["Lam", "ل"], ["Mim", "م"], ["Nun", "ن"], ["Wau", "و"], ["Va", "ۏ"], ["Ha bulat", "ه"], ["Hamzah", "ء"], ["Ya", "ي"], ["Ye", "ى"], ["Nya", "ڽ"]];
export const ABJAD = { A: "أي", B: "بي", C: "سي", D: "دي", E: "إي", F: "ايف", G: "جي", H: "ايچ", I: "اءي", J: "جيه", K: "کي", L: "ايل", M: "عيم", N: "عين", O: "او", P: "ڤي", Q: "قيو", R: "ار", S: "ايس", T: "تي", U: "يو", V: "ۏي", W: "دبليو", X: "ايکس", Y: "واي", Z: "زيد" };
export const hindi = (n) => String(n).replace(/\d/g, (d) => "٠١٢٣٤٥٦٧٨٩"[d]);
// rawak tetap supaya cetakan sama setiap kali
export const rawak = (benih) => { let a = benih * 2654435761 >>> 0; return () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
export const kocok = (a, r) => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
