// Sediakan folder untuk Cloudflare Pages. Cloudflare tidak menerima peraturan 404 Netlify, dan "/* /index.html 200"
// akan menindih semua fail. Jadi hanya halaman aplikasi ditulis semula; alamat lain mendapat 404.html secara automatik.
//   Aplikasi:  npm run build:cloudflare            folder dist
//   Dashboard: node cloudflare.mjs dashboard       folder dist-dashboard
//   teacherila.com: node cloudflare.mjs landing     folder dist-landing (portfolio/ di akar, landing/ di /jawiz/)
import fs from "node:fs";
const alamat = "https://jawiz7495.teacherila.com"; // jawi-7zt.pages.dev kekal membuka laman yang sama
// Alamat lama jawiz.teacherila.com dibawa ke alamat baharu oleh halaman itu sendiri, bukan peraturan Cloudflare: /sw.js yang dialihkan
// akan membekukan aplikasi yang sudah dipasang. Pelawat kekal sebentar jika log masuk belum selesai atau ada kemajuan yang belum dihantar ke akaun.
const pindah = `<script>if(location.hostname==="jawiz.teacherila.com"&&!/[?&](code|error)=/.test(location.search)){let tunggu=false;try{const baca=(k)=>JSON.parse(localStorage.getItem(k))||{};tunggu=Object.keys(baca("jawiz.guest")).some((k)=>!["profile","hari","last"].includes(k))||Object.keys(localStorage).some((k)=>k.startsWith("jawiz.antri.")&&Object.keys(baca(k)).length)}catch(e){}if(!tunggu)location.replace("${alamat}"+location.pathname+location.search+location.hash)}</script>`;
const tulis = (ke, halaman) => {
  fs.writeFileSync(ke + "/_redirects", halaman.map((h) => `/${h} / 200`).join("\n") + "\n");
  for (const f of ["netlify.toml", "BACA-SAYA.txt"]) fs.rmSync(ke + "/" + f, { force: true });
  console.log(ke, "sedia untuk Cloudflare Pages");
};
if (process.argv[2] === "dashboard") {
  fs.rmSync("dist-dashboard", { recursive: true, force: true });
  fs.cpSync("dashboard", "dist-dashboard", { recursive: true });
  tulis("dist-dashboard", ["murid", "murid/*", "aktiviti", "log-masuk", "bab", "akses", "contoh", "cikgu"]); // cikgu: alamat lama, kembali ke Utama
} else if (process.argv[2] === "landing") {
  fs.rmSync("dist-landing", { recursive: true, force: true });
  fs.cpSync("portfolio", "dist-landing", { recursive: true }); // teacherila.com
  fs.cpSync("landing", "dist-landing/jawiz", { recursive: true }); // teacherila.com/jawiz/
  for (const f of ["_headers", "404.html"]) fs.renameSync("dist-landing/jawiz/" + f, "dist-landing/" + f); // hanya dibaca di akar laman
  console.log("dist-landing sedia untuk Cloudflare Pages");
} else {
  for (const f of ["index.html", "sitemap.xml", "robots.txt"]) fs.writeFileSync("dist/" + f, fs.readFileSync("dist/" + f, "utf8").replaceAll("https://jawiz.netlify.app", alamat));
  fs.writeFileSync("dist/index.html", fs.readFileSync("dist/index.html", "utf8").replace("<head>", "<head>" + pindah));
  fs.cpSync("landing", "dist/info", { recursive: true }); for (const f of ["_headers", "404.html"]) fs.rmSync("dist/info/" + f); // selepas sw.mjs, jadi tidak disimpan oleh aplikasi
  tulis("dist", ["bab", "bab/*", "permainan", "lembaran", "video", "cerita", "cerita/*", "hasil", "profil", "panduan", "panduan/*", "guru", "ibu-bapa", "masuk"]);
  fs.writeFileSync("video-saiz.json", JSON.stringify(Object.fromEntries(fs.readdirSync("dist/video").filter((f) => f.endsWith(".mp4")).sort().map((f) => [f, fs.statSync("dist/video/" + f).size])), null, 1) + "\n"); // dibaca oleh functions/video
  fs.writeFileSync("dist/_routes.json", JSON.stringify({ version: 1, include: ["/video/*"], exclude: [] })); // hanya video melalui functions/, laman lain tidak memakan jatah harian
}
