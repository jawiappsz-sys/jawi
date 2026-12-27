// Susun aplikasi (dist) dan dashboard ke dalam salinan cabang gh-pages.  node terbit.mjs <folder gh-pages>
import fs from "node:fs";
import path from "node:path";
const ke = process.argv[2];
if (!ke || !fs.existsSync(ke) || !fs.existsSync("dist/index.html")) throw Error("Perlu dist dan folder gh-pages");
const rekod = path.join(ke, ".aset.json"), lama = fs.existsSync(rekod) ? JSON.parse(fs.readFileSync(rekod, "utf8")) : {}, kini = Date.now();
const buang = new Set(["_headers", "_redirects", "netlify.toml", "BACA-SAYA.txt", ".DS_Store"]);
const salin = (dari, tuju) => fs.cpSync(dari, tuju, { recursive: true, filter: (f) => !buang.has(path.basename(f)) });
// Aset binaan lama dikekalkan 14 hari supaya halaman yang masih dalam simpanan pelayar tidak rosak
for (const f of fs.readdirSync(ke)) if (![".git", ".aset.json", "assets"].includes(f)) fs.rmSync(path.join(ke, f), { recursive: true });
salin("dist", ke);
fs.rmSync(path.join(ke, "video"), { recursive: true, force: true }); // video dihantar oleh Cloudflare sahaja, video.json menggunakan alamat penuh
const baharu = new Set(fs.readdirSync("dist/assets")), aset = {};
for (const f of fs.readdirSync(path.join(ke, "assets"))) {
  const t = baharu.has(f) ? kini : lama[f] || 0;
  if (kini - t < 14 * 864e5) aset[f] = t; else fs.rmSync(path.join(ke, "assets", f), { recursive: true });
}
fs.writeFileSync(rekod, JSON.stringify(aset));
fs.writeFileSync(path.join(ke, ".nojekyll"), "");
salin("dashboard", path.join(ke, "papan"));
// Alamat github.io ialah gudang fail sahaja: pelawat dihantar ke alamat rasmi. Laman lain tidak boleh membingkaikannya.
const pagar = (u) => `<script>if(location.hostname.endsWith("github.io"))location.replace("${u}");else if(self!==top)try{top.location.href}catch(e){document.documentElement.hidden=true}</script>`;
const kepala = (f, u, tambah = "") => { const p = path.join(ke, f), s = fs.readFileSync(p, "utf8"), i = s.search(/<head>/i) + 6; if (i < 6) throw Error(f); fs.writeFileSync(p, s.slice(0, i) + pagar(u) + tambah + s.slice(i)); };
kepala("index.html", "https://jawizteacherila.netlify.app/", '<meta name="referrer" content="no-referrer">');
// jawizteacherila.netlify.app meneruskan /cerita/... ke fail GitHub Pages, jadi setiap alamat perlu failnya sendiri
fs.mkdirSync(path.join(ke, "cerita"), { recursive: true });
for (const n of ["cerita", ...JSON.parse(fs.readFileSync("src/cerita.json", "utf8")).map((x) => "cerita/" + x.nama)]) fs.copyFileSync(path.join(ke, "index.html"), path.join(ke, n + ".html"));
const csp = fs.readFileSync("dashboard/_headers", "utf8").match(/Content-Security-Policy: (.+)/)[1].replace(/; frame-ancestors[^;]*/, "");
kepala("papan/index.html", "https://jawiz-dashboard.netlify.app/", `<meta http-equiv="Content-Security-Policy" content="${csp}"><meta name="referrer" content="no-referrer">`);
console.log("Siap", ke, Object.keys(aset).length, "aset");
