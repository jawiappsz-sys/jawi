// Uji video bab.  node check-video.mjs            kod penghantar (tiruan Pages)
//                 URL=https://jawi-7zt.pages.dev node check-video.mjs   semua video di laman sebenar
import assert from "node:assert/strict";
import fs from "node:fs";
const senarai = JSON.parse(fs.readFileSync("public/video.json", "utf8"));
assert.equal(Object.keys(senarai).length, 22);
for (let n = 1; n <= 22; n++) { assert(senarai[n + "-0"], "bab " + n); assert(fs.existsSync(`public/poster/bab${n}.jpg`), "poster " + n); }
const cerita = JSON.parse(fs.readFileSync("src/cerita.json", "utf8")); // video bahagian Cerita Jawi
for (const x of cerita) { assert.equal(x.ayat.length, 5, x.nama); assert(fs.existsSync(`public/poster/cerita-${x.nama}.jpg`) && fs.existsSync(`public/kad-cerita/${x.nama}.webp`), "gambar " + x.nama); senarai["cerita-" + x.nama] = "https://jawi-7zt.pages.dev/video/" + x.video; }
if (process.env.URL) {
  await Promise.all(Object.entries(senarai).map(async ([k, u]) => {
    u = u.replace(/^https:\/\/[^/]+/, process.env.URL);
    const a = await fetch(u, { headers: { Range: "bytes=0-1" } }), b = await fetch(u, { method: "HEAD" }), z = await fetch(u, { headers: { Range: "bytes=-1000" } });
    assert.equal(a.status, 206, k); assert.equal((await a.arrayBuffer()).byteLength, 2); assert.equal((await z.arrayBuffer()).byteLength, 1000);
    const saiz = +a.headers.get("content-range").split("/")[1];
    assert.equal(a.headers.get("content-type"), "video/mp4"); assert(saiz > 2e6, k + " terlalu kecil");
    if (process.env.ASAL) assert.equal(saiz, fs.statSync(`${process.env.ASAL}/${u.split("/").pop()}`).size, k + " saiz berbeza");
    console.log(k, a.status, b.status, saiz);
  }));
} else {
  const { build } = await import("vite"); // Cloudflare menggabungkan JSON; Vite melakukan perkara sama untuk ujian ini
  const hasil = await build({ configFile: false, logLevel: "silent", build: { write: false, ssr: "functions/video/[nama].js" } });
  const { onRequest } = await import("data:text/javascript;base64," + Buffer.from(hasil.output[0].code).toString("base64"));
  const NAMA = "bab1-20261224.mp4", SAIZ = JSON.parse(fs.readFileSync("video-saiz.json", "utf8"))[NAMA];
  for (const u of Object.values(senarai)) { const f = u.split("/").pop(); assert.equal(JSON.parse(fs.readFileSync("video-saiz.json", "utf8"))[f], fs.statSync("public/video/" + f).size, f); }
  const isi = Buffer.from(Array.from({ length: SAIZ }, (_, i) => (i * 7) % 251));
  const ASSETS = { fetch: async (r) => (r.url.endsWith("bab1-20261224.mp4") ? new Response(new ReadableStream({ start(c) { for (let i = 0; i < SAIZ; i += 65000) c.enqueue(new Uint8Array(isi.subarray(i, i + 65000))); c.close(); } }), { headers: { "content-type": "video/mp4" } }) : new Response("<html>", { headers: { "content-type": "text/html" } })) };
  const minta = async (nama, range, method = "GET") => { const r = await onRequest({ request: new Request("https://x/video/" + nama, { method, headers: range ? { Range: range } : {} }), env: { ASSETS }, params: { nama } }); return [r.status, r.headers.get("content-range"), Buffer.from(await r.arrayBuffer())]; };
  const sama = async (q, s, cr, b) => { const r = await minta(...q); assert.equal(r[0], s); assert.equal(r[1], cr); if (b) assert(r[2].equals(b)); };
  await sama([NAMA], 200, null, isi);
  await sama([NAMA, "bytes=0-1"], 206, `bytes 0-1/${SAIZ}`, isi.subarray(0, 2));
  await sama([NAMA, "bytes=64999-65000"], 206, `bytes 64999-65000/${SAIZ}`, isi.subarray(64999, 65001));
  await sama([NAMA, "bytes=5000000-6000000"], 206, `bytes 5000000-6000000/${SAIZ}`, isi.subarray(5000000, 6000001));
  await sama([NAMA, "bytes=500-"], 206, `bytes 500-${SAIZ - 1}/${SAIZ}`, isi.subarray(500));
  await sama([NAMA, "bytes=-100"], 206, `bytes ${SAIZ - 100}-${SAIZ - 1}/${SAIZ}`, isi.subarray(SAIZ - 100));
  await sama([NAMA, `bytes=${SAIZ - 10}-${SAIZ + 99}`], 206, `bytes ${SAIZ - 10}-${SAIZ - 1}/${SAIZ}`, isi.subarray(SAIZ - 10));
  await sama([NAMA, `bytes=${SAIZ}-`], 416, `bytes */${SAIZ}`);
  await sama([NAMA, null, "HEAD"], 200, null); await sama([NAMA, null, "POST"], 405, null);
  for (const n of ["bab99-20261224.mp4", "..%2Fx", "constructor"]) { await sama([n], 404, null); await sama([n, "bytes=0-1"], 404, null); }
}
console.log("Video: lulus");
