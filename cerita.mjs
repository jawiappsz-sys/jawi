// Sediakan bahan bahagian Cerita Jawi daripada folder projek video.  node cerita.mjs <folder "app matematika">
// Menulis src/cerita.json (teks), public/kad-cerita/<nama>.webp (kad) dan public/poster/cerita-<nama>.jpg (gambar depan video).
// Cerita tanpa fail public/video/cerita-<nama>-<tarikh>.mp4 dilangkau, jadi cerita baharu hanya muncul apabila videonya siap.
import fs from "node:fs";
import { execFileSync } from "node:child_process";
import sharp from "sharp";
const asal = process.argv[2];
const senarai = { arnab: "arnab-jawi", ayam: "ayam-jawi", beruang: "beruang", "biri-biri": "biri-biri", buaya: "buaya", burung: "burung-jawi", gajah: "gajah", "ibu-kucing": "ibu-kucing", ikan: "ikan", kuda: "kuda-jawi", "kura-kura": "kura-kura", lebah: "lebah", lembu: "lembu", "lumba-lumba": "lumba-lumba", monyet: "monyet", panda: "panda-jawi", "rama-rama": "rama-rama", rusa: "rusa", singa: "singa-jawi", zirafah: "zirafah" };
const tajuk = (s) => s.replace(/^Ini (ikan (?=lumba))?/, "").replace(/\.$/, "").replace(/(^|[ -])\p{L}/gu, (x) => x.toUpperCase());
fs.mkdirSync("public/kad-cerita", { recursive: true });
const hasil = [];
for (const [nama, folder] of Object.entries(senarai)) {
  const video = fs.readdirSync("public/video").filter((f) => new RegExp(`^cerita-${nama}-\\d{8}\\.mp4$`).test(f)).sort().at(-1);
  if (!video) { console.log("Belum ada video:", nama); continue; }
  const ayat = JSON.parse(fs.readFileSync(`${asal}/${folder}/cerita.json`, "utf8")), saat = Math.round(+execFileSync("ffprobe", ["-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", "public/video/" + video]));
  hasil.push({ nama, tajuk: tajuk(ayat[0][1]), jawi: ayat[0][0].replace(/^اين (ايکن (?=لومبا))?/, "").replace(/\.$/, ""), saat, video, ayat });
  await sharp(`${asal}/${folder}/media/0.png`).resize(420).webp({ quality: 78 }).toFile(`public/kad-cerita/${nama}.webp`);
  execFileSync("ffmpeg", ["-v", "error", "-y", "-ss", "0.5", "-i", "public/video/" + video, "-frames:v", "1", "-q:v", "4", `public/poster/cerita-${nama}.jpg`]);
}
fs.writeFileSync("src/cerita.json", JSON.stringify(hasil, null, 1) + "\n");
console.log(hasil.length, "cerita:", hasil.map((x) => `${x.tajuk} ${x.jawi}`).join(", "));
