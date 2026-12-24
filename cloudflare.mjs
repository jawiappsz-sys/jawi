// Sediakan dist untuk Cloudflare Pages.  Perintah binaan di Cloudflare: npm run build:cloudflare   Folder: dist
// Cloudflare tidak menerima peraturan 404 Netlify, dan "/* /index.html 200" akan menindih semua fail.
// Hanya halaman aplikasi ditulis semula; alamat lain mendapat 404.html secara automatik.
import fs from "node:fs";
const halaman = ["bab", "bab/*", "permainan", "lembaran", "video", "hasil", "profil", "panduan", "panduan/*", "guru", "ibu-bapa", "masuk"];
fs.writeFileSync("dist/_redirects", halaman.map((h) => `/${h} / 200`).join("\n") + "\n");
for (const f of ["netlify.toml", "BACA-SAYA.txt"]) fs.rmSync("dist/" + f, { force: true });
console.log("dist sedia untuk Cloudflare Pages");
