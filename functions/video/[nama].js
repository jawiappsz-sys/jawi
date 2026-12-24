// Cloudflare Pages Function: hantar video pengajaran dalam public/video.
// iPhone meminta video sepotong demi sepotong (Range) dan memerlukan jawapan 206; fail biasa Pages selalu membalas 200.
// Kod ini mengambil fail penuh daripada Pages dan menghantar potongan yang diminta sahaja, tanpa menyimpan semuanya dalam memori.
// Nama fail mengandungi tarikh, jadi boleh disimpan lama. Untuk menukar video: guna nama baharu, kemudian ubah public/video.json.
import saizVideo from "../../video-saiz.json"; // ditulis oleh cloudflare.mjs; Pages tidak memberitahu saiz fail kepada kod ini
export function julat(teks, saiz) {
  const m = /^bytes=(\d*)-(\d*)$/.exec(teks || "");
  if (!m || (!m[1] && !m[2])) return null; // tiada permintaan potongan yang sah: hantar penuh
  const mula = m[1] ? +m[1] : Math.max(0, saiz - +m[2]), akhir = m[1] && m[2] ? Math.min(+m[2], saiz - 1) : saiz - 1;
  return mula > akhir ? "salah" : [mula, akhir];
}
export function potong(aliran, mula, akhir) {
  const pembaca = aliran.getReader();
  let di = 0;
  return new ReadableStream({
    async pull(keluar) {
      for (;;) {
        const { done, value } = await pembaca.read();
        if (done) return keluar.close();
        const dari = Math.max(0, mula - di), ke = Math.min(value.length, akhir + 1 - di);
        di += value.length;
        if (ke > dari) keluar.enqueue(value.subarray(dari, ke));
        if (di > akhir) { keluar.close(); pembaca.cancel().catch(() => {}); return; }
        if (ke > dari) return;
      }
    },
    cancel: (sebab) => pembaca.cancel(sebab),
  });
}
export async function onRequest({ request, env, params }) {
  if (!["GET", "HEAD"].includes(request.method)) return new Response(null, { status: 405, headers: { Allow: "GET, HEAD" } });
  const saiz = Object.hasOwn(saizVideo, params.nama) && saizVideo[params.nama];
  if (!saiz) return new Response("Tiada", { status: 404 });
  const fail = await env.ASSETS.fetch(new Request(new URL("/video/" + params.nama, request.url)));
  if (fail.status !== 200 || !/^video\//.test(fail.headers.get("content-type") || "")) { fail.body?.cancel().catch(() => {}); return new Response("Tiada", { status: 404 }); }
  const h = new Headers({ "Content-Type": "video/mp4", "Cache-Control": "public, max-age=31536000, immutable", "X-Content-Type-Options": "nosniff" });
  if (fail.headers.get("etag")) h.set("ETag", fail.headers.get("etag"));
  h.set("Accept-Ranges", "bytes");
  const j = julat(request.headers.get("range"), saiz);
  if (request.method === "HEAD" || j === "salah") {
    fail.body?.cancel().catch(() => {});
    if (j === "salah") return new Response(null, { status: 416, headers: { "Content-Range": "bytes */" + saiz } });
    h.set("Content-Length", String(saiz));
    return new Response(null, { headers: h });
  }
  const panjang = j ? j[1] - j[0] + 1 : saiz;
  let isi = j ? potong(fail.body, j[0], j[1]) : fail.body;
  if (typeof FixedLengthStream !== "undefined") { const tetap = new FixedLengthStream(panjang); isi.pipeTo(tetap.writable).catch(() => {}); isi = tetap.readable; } // supaya Content-Length dihantar
  h.set("Content-Length", String(panjang));
  if (j) h.set("Content-Range", `bytes ${j[0]}-${j[1]}/${saiz}`);
  return new Response(isi, { status: j ? 206 : 200, headers: h });
}
