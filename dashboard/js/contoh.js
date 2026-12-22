// Data rekaan untuk mod contoh. Bentuk jawapan sama dengan fungsi jawiz_dash_* dalam Supabase.
import { bab } from "./data-bab.js";
import { kunciHari } from "./bantu.js";
let benih = 20261222;
const r = () => ((benih = (benih * 1664525 + 1013904223) >>> 0), benih / 2 ** 32), antara = (a, b) => a + Math.floor(r() * (b - a + 1)), satu = (l) => l[antara(0, l.length - 1)];
const kini = Date.now(), HARI = 864e5, iso = (t) => new Date(t).toISOString();
const uuid = (n) => "00000000-0000-4000-8000-" + String(n).padStart(12, "0");
const slug = ["gelembung-jawi", "kilat-jawi", "kereta-jawi", "pengembaraan-jawi", "hujan-jawi", "lompat-jawi", "kebun-jawi", "tarik-tali-jawi", "pancing-jawi", "pinball-jawi", "menara-jawi", "potong-tali-jawi", "irama-jawi", "turbo-jawi", "labirin-jawi", "terbang-hamzah", "kedai-jawi", "teka-jawi", "lastik-jawi", "angkasa-angka", "kad-kembar", "bola-jawi"];
const nama = ["Aina", "Danish", "Iman", "Hana", "Afiq", "Sofea", "Haziq", "Balqis", "Irfan", "Maryam", "Zikri", "Alya", "Umar", "Nadia", "Faris", "Dina", "Luqman", "Syifa", "Adam", "Safiya", "Rayyan", "Qaisara", "Hakim", "Zara"];
const alat = ["Android · Chrome", "Android · Chrome", "Android · Samsung Internet", "iPhone · Safari", "iPad · Safari", "Windows · Chrome", "Chromebook · Chrome"];
let orang = [], sejarah = [], masuk = [], no = 0;
function tambah(n, cikgu, emel) {
  const id = uuid(orang.length + 1), senyap = !cikgu && orang.length % 8 === 6, daftar = kini - antara(senyap ? 20 : 2, 34) * HARI, bijak = 0.45 + r() * 0.5, k = {};
  let b = 1, topik = 0;
  const o = { id, nama: n, watak: antara(0, 3), emel, cikgu, daftar: iso(daftar), kemajuan: k };
  let akhir = daftar;
  for (let t = daftar; t <= kini; t += HARI) {
    if (r() > (cikgu ? 0.2 : 0.55) || (senyap && kini - t < 9 * HARI)) continue;
    // sesi petang waktu Malaysia; hari ini sentiasa sebelum masa sekarang
    let m = Math.min(new Date(kunciHari(t) + "T00:00:00+08:00").getTime() + antara(15 * 60, 21 * 60) * 6e4, kini - antara(25, 260) * 6e4);
    if (m < daftar) m = daftar;
    if (r() < 0.6 || t === daftar) masuk.push({ owner: id, peranti: satu(alat), masa: m - 6e4 });
    for (let i = antara(2, 6); i > 0 && b <= 22 && m < kini - 6e4; i--, m += antara(2, 6) * 6e4) {
      const x = { owner: id, bab: b, topik: null, betul: null, jumlah: null, bintang: null, cubaan: null, masa: m };
      if (topik < bab[b - 1].topik.length) { Object.assign(x, { jenis: "baca", aktiviti: "baca", topik: topik + 1 }); k["baca" + b + "-" + topik++] = true; }
      else {
        const kuiz = !!k[slug[b - 1] + b], jumlah = kuiz ? 6 : 8, betul = Math.min(jumlah, Math.round(jumlah * Math.min(1, bijak + r() * 0.45 - (b % 5 === 0 ? 0.25 : 0)))), a = kuiz ? "kuiz" : slug[b - 1], bint = betul === jumlah ? 3 : betul / jumlah > 0.6 ? 2 : 1, lama = k[a + b];
        Object.assign(x, { jenis: kuiz ? "kuiz" : "main", aktiviti: a, betul, jumlah, bintang: bint, cubaan: (lama?.tries || 0) + 1 });
        k[a + b] = { id: b, mode: a, stars: Math.max(bint, lama?.stars || 0), hits: betul, total: jumlah, tries: x.cubaan, date: m };
        if (kuiz && (bint === 3 || r() < 0.6)) { b++; topik = 0; }
      }
      sejarah.push(x); akhir = Math.max(akhir, m);
    }
  }
  o.aktif = iso(akhir); orang.push(o);
}
nama.forEach((n) => tambah(n, false, n.toLowerCase() + "@example.com"));
tambah("Cikgu Ila", true, "cikgu.ila@example.com"); orang.at(-1).watak = 1; tambah("Cikgu Amir", true, "cikgu.amir@example.com");
sejarah = sejarah.sort((a, b) => a.masa - b.masa).map((x, i) => ({ ...x, id: i + 1, masa: iso(x.masa) })).reverse();
masuk = masuk.sort((a, b) => a.masa - b.masa).map((x, i) => ({ ...x, id: i + 1, masa: iso(x.masa) })).reverse();
let senaraiCikgu = [{ emel: "cikgu.ila@example.com", utama: true, ditambah: iso(kini - 34 * HARI) }, { emel: "cikgu.amir@example.com", utama: false, ditambah: iso(kini - 20 * HARI) }];
let catatan = [["cikgu.ila@example.com", "buka", null, 4], ["cikgu.amir@example.com", "eksport", null, 190], ["cikgu.amir@example.com", "buka", null, 192], ["cikgu.ila@example.com", "buka", null, 1500], ["cikgu.ila@example.com", "tambah_cikgu", "cikgu.amir@example.com", 28800]].map(([emel, tindakan, butiran, m]) => ({ id: ++no, emel, tindakan, butiran, masa: iso(kini - m * 6e4) }));
const catat = (tindakan, butiran) => catatan.unshift({ id: ++no, emel: "cikgu.ila@example.com", tindakan, butiran, masa: iso(Date.now()) });
const siapa = (id) => orang.find((o) => o.id === id);
const purata = (l) => { const q = l.filter((x) => x.jenis === "kuiz"); return q.length ? Math.round((100 * q.reduce((n, x) => n + x.betul, 0)) / q.reduce((n, x) => n + x.jumlah, 0)) : null; };
const kira = (l, j) => l.filter((x) => x.jenis === j).length;
const fungsi = {
  ringkasan({ p_hari = 14 }) {
    const m = orang.filter((o) => !o.cikgu), s = sejarah.filter((x) => siapa(x.owner) && !siapa(x.owner).cikgu), hari = Array.from({ length: p_hari }, (_, i) => kunciHari(kini - (p_hari - 1 - i) * HARI)), t = s.filter((x) => kunciHari(x.masa) >= hari[0]);
    return { murid: m.length, baharu: m.filter((o) => kini - new Date(o.daftar) < 7 * HARI).length, aktif_hari: m.filter((o) => kunciHari(o.aktif) === kunciHari()).length, aktif_minggu: m.filter((o) => kini - new Date(o.aktif) < 7 * HARI).length,
      masuk_hari: masuk.filter((x) => siapa(x.owner) && !siapa(x.owner).cikgu && kunciHari(x.masa) === kunciHari()).length, baca: kira(t, "baca"), main: kira(t, "main"), kuiz: kira(t, "kuiz"), purata: purata(t),
      siri: hari.map((h) => { const d = t.filter((x) => kunciHari(x.masa) === h); return { h, baca: kira(d, "baca"), main: kira(d, "main"), kuiz: kira(d, "kuiz"), murid: new Set(d.map((x) => x.owner)).size }; }),
      bab: bab.map((b) => { const d = s.filter((x) => x.bab === b.id); return { bab: b.id, murid: new Set(d.map((x) => x.owner)).size, baca: kira(d, "baca"), main: kira(d, "main"), kuiz: kira(d, "kuiz"), purata: purata(d) }; }) };
  },
  peserta: () => orang.map(({ kemajuan: k, ...o }) => { const s = sejarah.filter((x) => x.owner === o.id), l = masuk.filter((x) => x.owner === o.id), v = Object.entries(k); return { ...o, topik: v.filter(([a]) => a.startsWith("baca")).length, bintang: v.reduce((n, [, x]) => n + (x.stars || 0), 0), pelekat: v.filter(([a, x]) => a.startsWith("kuiz") && x.stars === 3).length, main: kira(s, "main"), kuiz: kira(s, "kuiz"), purata: purata(s), masuk: l.length, masuk_akhir: l[0]?.masa || null }; }).sort((a, b) => new Date(b.aktif) - new Date(a.aktif)),
  seorang: ({ p_id }) => { const o = siapa(p_id); return o ? { ...o, sejarah: sejarah.filter((x) => x.owner === p_id).slice(0, 60), masuk: masuk.filter((x) => x.owner === p_id).slice(0, 20) } : null; },
  aktiviti: ({ p_cikgu = false, p_jenis, p_bab, p_id }) => sejarah.filter((x) => siapa(x.owner)?.cikgu === p_cikgu && (!p_jenis || x.jenis === p_jenis) && (!p_bab || x.bab === p_bab) && (!p_id || x.id < p_id)).slice(0, 50).map((x) => ({ ...x, nama: siapa(x.owner).nama, watak: siapa(x.owner).watak })),
  masuk: ({ p_id } = {}) => masuk.filter((x) => siapa(x.owner) && (!p_id || x.id < p_id)).slice(0, 50).map((x) => { const { nama, watak, emel, cikgu } = siapa(x.owner); return { ...x, nama, watak, emel, cikgu }; }),
  cikgu: () => ({ senarai: senaraiCikgu.map((c) => { const o = orang.find((x) => x.emel === c.emel); return { ...c, nama: o?.nama, watak: o?.watak, id: o?.id, buka_akhir: catatan.find((x) => x.emel === c.emel && x.tindakan === "buka")?.masa || null }; }), catatan }),
  tambah_cikgu: ({ p_emel }) => { senaraiCikgu.push({ emel: p_emel.toLowerCase(), utama: false, ditambah: iso(Date.now()) }); catat("tambah_cikgu", p_emel.toLowerCase()); },
  buang_cikgu: ({ p_emel }) => { senaraiCikgu = senaraiCikgu.filter((c) => c.utama || c.emel !== p_emel); catat("buang_cikgu", p_emel); },
  padam_peserta: ({ p_id }) => { catat("padam_peserta", siapa(p_id).nama); orang = orang.filter((o) => o.id !== p_id); },
  catat_eksport: () => catat("eksport"),
};
export const jawab = async (nama, args) => structuredClone(fungsi[nama](args) ?? null);
