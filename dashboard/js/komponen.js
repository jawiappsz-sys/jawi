// Bahagian yang dikongsi oleh semua halaman
import { html, jam, ikutHari, lalu } from "./bantu.js";
import { ikon } from "./ikon.js";
import { bab, namaMain } from "./data-bab.js";
export const muka = (o, s = 46) => html`<img class="muka" src="/gambar/a${Number(o.watak ?? 1)}.webp" width="${s}" height="${s}" alt="">`;
export const kad = (ik, nilai, label, nota) => html`<div class="kad"><span class="bulat">${ikon(ik)}</span><div><b>${nilai}</b><span>${label}</span>${nota && html`<small>${nota}</small>`}</div></div>`;
export const kosong = (ayat, pose = 1) => html`<div class="kosong"><img src="/gambar/pose${pose}.webp" width="120" alt=""><p>${ayat}</p></div>`;
export const bintang = (n) => html`<span class="bintang" aria-label="${n} bintang">${[1, 2, 3].map((i) => html`<i class="${i <= n ? "on" : ""}">${ikon("bintang", 15)}</i>`)}</span>`;
export const bar = (v, label) => html`<span class="bar" role="img" aria-label="${label}: ${v}%"><i style="width:${Number(v)}%"></i></span>`;
export const status = (p) => {
  const h = (Date.now() - new Date(p.aktif)) / 6e4;
  return h < 5 ? html`<span class="tanda hijau">Sedang aktif</span>` : h < 10080 ? html`<span class="tanda">${lalu(p.aktif)}</span>` : html`<span class="tanda kelabu">${lalu(p.aktif)}</span>`;
};
// "membaca Kenali 37 huruf tunggal"
export function perbuatan(x) {
  const b = bab[x.bab - 1];
  if (x.jenis === "baca") return ["Baca", b.topik[x.topik - 1] || "Topik " + x.topik];
  return [x.jenis === "kuiz" ? "Kuiz" : "Main", x.jenis === "kuiz" ? b.tajuk : namaMain[x.aktiviti] || "Permainan"];
}
const ikonJenis = { baca: "bab", main: "main", kuiz: "kuiz" };
export const barisAktiviti = (x, orang = true) => {
  const [buat, apa] = perbuatan(x);
  return html`<li class="baris ${x.jenis}">
    ${orang ? muka(x) : html`<span class="bulat jenis">${ikon(ikonJenis[x.jenis])}</span>`}
    <div class="isi">${orang && html`<a class="nama" href="/murid/${x.owner}">${x.nama}</a>`}<span><b class="buat ${x.jenis}">${buat}</b> ${apa}</span><small><span>Bab ${x.bab}</span><i> · </i><span>${jam(x.masa)}</span></small></div>
    <div class="hujung">${x.jumlah ? html`<b>${x.betul}/${x.jumlah}</b>` : ""}${x.bintang != null ? bintang(x.bintang) : ""}</div></li>`;
};
export const senaraiHari = (list, baris, luas) => ikutHari(list).map(([h, isi]) => html`<h3 class="hari">${h}</h3><ul class="senarai ${luas ? "luas" : ""}">${isi.map(baris)}</ul>`);
const tindakan = { buka: ["mata", "Membuka dashboard"], eksport: ["turun", "Memuat turun senarai murid"], tambah_cikgu: ["tambah", "Menambah cikgu"], buang_cikgu: ["buang", "Membuang akses cikgu"], padam_peserta: ["buang", "Memadam peserta"] };
export const barisCatatan = (x) => {
  const [ik, t] = tindakan[x.tindakan] || ["aktiviti", x.tindakan];
  return html`<li class="baris"><span class="bulat jenis">${ikon(ik)}</span><div class="isi"><b class="nama">${x.emel}</b><span>${t}${x.butiran ? html`: <b>${x.butiran}</b>` : ""}</span><small>${jam(x.masa)}</small></div></li>`;
};
export const pilihan = (nama, senarai, kini) => html`<div class="cip" role="group" aria-label="${nama}">${senarai.map(([k, t]) => html`<button data-${nama}="${k}" aria-pressed="${String(k) === String(kini)}">${t}</button>`)}</div>`;
