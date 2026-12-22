// Menjana dashboard/js/data-bab.js, dashboard/js/ikon.js dan dashboard/config.js daripada sumber JawiZ. Jalankan apabila bab berubah.
import fs from "node:fs";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import * as lucide from "lucide-react";
import { arked } from "./src/arked.js";
const book = ["awal", "akhir"].flatMap((f) => JSON.parse(fs.readFileSync("src/" + f + ".json")));
const bab = book.map((b, i) => ({ id: b.id, tajuk: b.title, topik: b.sections.map((s) => s.title), game: arked[i][1] }));
fs.writeFileSync("dashboard/js/data-bab.js", "// Dijana oleh dashboard-data.mjs\nexport const bab = " + JSON.stringify(bab, null, 1) + ";\nexport const namaMain = " + JSON.stringify({ kuiz: "Kuiz Jawi", cari: "Cari Planet", padan: "Padan Bintang", susun: "Susun Huruf", tekap: "Tekap Jawi", ...Object.fromEntries(arked.map(([k, n]) => [k, n])) }, null, 1) + ";\n");
const nama = { utama: "house", murid: "users", aktiviti: "activity", masuk: "log-in", bab: "book-open", cikgu: "graduation-cap", keluar: "log-out", bintang: "star", main: "gamepad-2", kuiz: "circle-help", pelekat: "trophy", cari: "search", muat: "refresh-cw", turun: "download", kembali: "arrow-left", kanan: "chevron-right", buang: "trash-2", tambah: "plus", telefon: "smartphone", komputer: "monitor", mata: "eye", amaran: "triangle-alert", betul: "check", tutup: "x", kunci: "lock", hari: "calendar-days" };
const out = {};
for (const [k, f] of Object.entries(nama)) {
  const el = lucide[f.split("-").map((x) => x[0].toUpperCase() + x.slice(1)).join("")];
  if (!el) throw Error("ikon tiada: " + f);
  out[k] = renderToStaticMarkup(createElement(el)).replace(/^<svg[^>]*>|<\/svg>$/g, "");
}
fs.writeFileSync("dashboard/js/ikon.js", "// Ikon Lucide (ISC). Dijana oleh dashboard-data.mjs\nimport { raw } from \"./bantu.js\";\nconst laluan = " + JSON.stringify(out, null, 1) + ";\nexport const ikon = (n, s = 22) => raw(`<svg width=\"${s}\" height=\"${s}\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2.3\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\">${laluan[n]}</svg>`);\n");
fs.copyFileSync("public/config.js", "dashboard/config.js");
