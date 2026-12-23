// Menukar ilustrasi berwarna JawiZ kepada lukisan garisan hitam putih untuk dicetak dan diwarnakan.
// node garisan.mjs  ->  pic/objN.jpg
import fs from "fs";
import sharp from "sharp";
const W = 640, had = (x) => Math.min(1, Math.max(0, x));
async function garis(f, o) {
  const asas = await sharp(f).flatten({ background: "#fff" }).resize(W, W, { fit: "contain", background: "#fff", kernel: "lanczos3" }).png().toBuffer();
  const kabur = (s) => sharp(asas).blur(s).removeAlpha().raw().toBuffer();
  const [x, y] = await Promise.all([kabur(2), kabur(5.2)]), n = W * W, g = Buffer.alloc(n);
  for (let i = 0; i < n; i++) {
    let e = 0;
    for (let c = 0; c < 3; c++) e = Math.max(e, had((y[i * 3 + c] * 0.985 - x[i * 3 + c] + 1) / 15));
    const L = (x[i * 3] * 0.3 + x[i * 3 + 1] * 0.59 + x[i * 3 + 2] * 0.11) / 255;
    g[i] = 255 * (1 - Math.max(had((e - 0.32) * 2.1), had((0.2 - L) * 7) * 0.62));
  }
  // buang bintik halus
  const lihat = new Uint8Array(n);
  for (let i = 0; i < n; i++) if (g[i] < 140 && !lihat[i]) {
    const t = [i]; lihat[i] = 1;
    for (let k = 0; k < t.length; k++) for (const d of [-1, 1, -W, W]) { const j = t[k] + d; if (j >= 0 && j < n && g[j] < 140 && !lihat[j]) { lihat[j] = 1; t.push(j); } }
    if (t.length < 60) for (const k of t) for (const d of [0, -1, 1, -W, W, -2, 2, -2 * W, 2 * W]) if (k + d >= 0 && k + d < n) g[k + d] = 255;
  }
  // tepi gambar jiran yang termasuk dalam potongan
  const [kiri, kanan, atas] = { obj109: [0, 0.945, 0], obj73: [0, 1, 0.018] }[o.match(/obj\d+/)[0]] || [0, 1, 0];
  for (let i = 0; i < n; i++) if (i % W < kiri * W || i % W > kanan * W || i < atas * n) g[i] = 255;
  await sharp(g, { raw: { width: W, height: W, channels: 1 } }).blur(0.6).resize(310).toColourspace("b-w").jpeg({ quality: 45, mozjpeg: true }).toFile(o);
}
fs.mkdirSync("pic", { recursive: true });
const semua = fs.readdirSync("../public/montaj").filter((f) => f.startsWith("obj"));
for (let i = 0; i < semua.length; i += 4) await Promise.all(semua.slice(i, i + 4).map((f) => garis("../public/montaj/" + f, "pic/" + f.replace("webp", "jpg"))));
console.log(semua.length, "lukisan");
