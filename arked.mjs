// Jana bank soalan arked daripada kandungan bab. Dijalankan setiap kali npm run build.
import fs from "node:fs";
import { drawings } from "./src/illustrations.js";
const book = ["awal", "akhir"].flatMap((f) => JSON.parse(fs.readFileSync("src/" + f + ".json")));
const kata = [], ada = new Set();
for (const c of book) {
  const senarai = c.id === 1 ? c.sections[0].examples : c.pairs;
  for (const [r, j] of senarai) {
    if (r.length > 16 || ada.has(c.id + r + j)) continue;
    ada.add(c.id + r + j);
    const g = drawings[r.toLowerCase()];
    kata.push([c.id, r, j, ...(g ? [g] : [])]);
  }
}
fs.writeFileSync(
  "public/g/_kit/bank.js",
  "/* Dijana oleh arked.mjs daripada src/awal.json dan src/akhir.json. Jangan sunting di sini.\n   Setiap baris: [bab, Rumi, Jawi, nombor gambar] */\nwindow.JAWI_BANK={bab:" +
    JSON.stringify(book.map((c) => c.title)) + ",kata:[\n" + kata.map((k) => JSON.stringify(k)).join(",\n") + "\n]};\n",
);
console.log("Bank arked:", kata.length, "perkataan,", kata.filter((k) => k[3]).length, "bergambar");
