// Salinan dist tanpa log masuk Google, khas untuk jawiz.netlify.app.
//   npm run build && node tanpa-login.mjs <folder keluaran>
// config.js dalam repo MESTI kekal bersambung Supabase: jawizteacherila.netlify.app dibina terus daripada repo ini.
import fs from "node:fs";
import path from "node:path";
const ke = process.argv[2];
if (!ke || fs.existsSync(ke)) throw Error("Beri nama folder keluaran yang belum wujud");
fs.cpSync("dist", ke, { recursive: true });
const tulis = (f, s) => fs.writeFileSync(path.join(ke, f), s), baca = (f) => fs.readFileSync(path.join(ke, f), "utf8");
tulis("config.js", `// Laman ini digunakan tanpa akaun. Kemajuan disimpan dalam pelayar sahaja.
window.JAWIZ_CONFIG = {};
// Pengguna yang pernah masuk di laman ini: salinan kemajuan pada peranti dikekalkan sebagai kemajuan tanpa akaun, sesi lama dibuang.
(function () {
  try {
    var s = localStorage, k = Object.keys(s), a = k.filter(function (x) { return /^jawiz\\.[0-9a-f-]{36}$/.test(x); });
    if (a.length === 1 && (s["jawiz.guest"] || "{}") === "{}") {
      s["jawiz.guest"] = s[a[0]];
      var p = "pic." + a[0].slice(6);
      if (s[p]) s["pic.guest"] = s[p];
    }
    k.forEach(function (x) { if (/^sb-.*-auth-token/.test(x)) s.removeItem(x); });
  } catch (e) {}
})();
`);
// Dasar privasi: hanya bahagian yang benar untuk laman tanpa akaun
const p = baca("privasi.html"), kepala = p.slice(0, p.indexOf("<h2>")).replace(/Dikemas kini [^<]+/, "Dikemas kini 24 Disember 2026"), hubungi = p.slice(p.indexOf("<h2>Hubungi kami"));
tulis("privasi.html", kepala + `<h2>Maklumat yang disimpan</h2>
<p>Nama panggilan, watak, foto yang kamu pilih dan kemajuan belajar disimpan dalam pelayar pada peranti kamu sahaja. Laman ini tidak meminta akaun atau e-mel, dan tidak menghantar kemajuan kamu kepada sesiapa.</p>
<p>Laman ini dihoskan oleh Netlify, yang menerima alamat IP pelawat seperti semua laman web.</p>

<h2>Padam maklumat</h2>
<p>Buka <a href="/profil">Profil</a> dan mula semula, atau kosongkan data laman ini dalam tetapan pelayar.</p>

` + hubungi);
tulis("sitemap.xml", baca("sitemap.xml").replace(/<url><loc>[^<]*\/panduan\/akaun<\/loc><\/url>/, ""));
if (/supabase|sb_publishable/.test(baca("config.js"))) throw Error("config.js masih bersambung");
console.log("Siap: " + ke);
