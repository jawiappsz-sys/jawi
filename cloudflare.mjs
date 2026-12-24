// Sediakan folder untuk Cloudflare Pages. Cloudflare tidak menerima peraturan 404 Netlify, dan "/* /index.html 200"
// akan menindih semua fail. Jadi hanya halaman aplikasi ditulis semula; alamat lain mendapat 404.html secara automatik.
//   Aplikasi:  npm run build:cloudflare            folder dist
//   Dashboard: node cloudflare.mjs dashboard       folder dist-dashboard
//   Landing page: node cloudflare.mjs landing       folder dist-landing
import fs from "node:fs";
const alamat = "https://jawi-7zt.pages.dev"; // tukar di sini apabila domain sendiri dipasang
const landing = (ke, url) => { // url: alamat penuh landing page, untuk pautan perkongsian
  fs.cpSync("landing", ke, { recursive: true });
  fs.writeFileSync(ke + "/index.html", fs.readFileSync(ke + "/index.html", "utf8").replaceAll("https://jawiz.pages.dev/", url));
};
const tulis = (ke, halaman) => {
  fs.writeFileSync(ke + "/_redirects", halaman.map((h) => `/${h} / 200`).join("\n") + "\n");
  for (const f of ["netlify.toml", "BACA-SAYA.txt"]) fs.rmSync(ke + "/" + f, { force: true });
  console.log(ke, "sedia untuk Cloudflare Pages");
};
if (process.argv[2] === "dashboard") {
  fs.rmSync("dist-dashboard", { recursive: true, force: true });
  fs.cpSync("dashboard", "dist-dashboard", { recursive: true });
  tulis("dist-dashboard", ["murid", "murid/*", "aktiviti", "log-masuk", "bab", "contoh", "cikgu"]); // cikgu: alamat lama, kembali ke Utama
} else if (process.argv[2] === "landing") {
  fs.rmSync("dist-landing", { recursive: true, force: true });
  landing("dist-landing", "https://jawiz.pages.dev/"); // projek berasingan
  console.log("dist-landing sedia untuk Cloudflare Pages");
} else {
  for (const f of ["index.html", "sitemap.xml", "robots.txt"]) fs.writeFileSync("dist/" + f, fs.readFileSync("dist/" + f, "utf8").replaceAll("https://jawiz.netlify.app", alamat));
  landing("dist/info", alamat + "/info/"); for (const f of ["_headers", "404.html"]) fs.rmSync("dist/info/" + f); // selepas sw.mjs, jadi tidak disimpan oleh aplikasi
  tulis("dist", ["bab", "bab/*", "permainan", "lembaran", "video", "hasil", "profil", "panduan", "panduan/*", "guru", "ibu-bapa", "masuk"]);
  fs.writeFileSync("video-saiz.json", JSON.stringify(Object.fromEntries(fs.readdirSync("dist/video").filter((f) => f.endsWith(".mp4")).sort().map((f) => [f, fs.statSync("dist/video/" + f).size])), null, 1) + "\n"); // dibaca oleh functions/video
  fs.writeFileSync("dist/_routes.json", JSON.stringify({ version: 1, include: ["/video/*"], exclude: [] })); // hanya video melalui functions/, laman lain tidak memakan jatah harian
}
