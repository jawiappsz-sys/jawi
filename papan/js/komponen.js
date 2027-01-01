// Bahagian yang dikongsi oleh semua halaman
import { html, jam, ikutHari, lalu } from "./bantu.js";
import { ikon } from "./ikon.js";
import { bab, namaMain } from "./data-bab.js";
import { dalamTalian } from "./langsung.js";
export const muka = (o, s = 46) => html`<img class="muka" src="/gambar/a${Number(o.watak ?? 1)}.webp" width="${s}" height="${s}" alt="">`;
export const kad = (ik, nilai, label, nota) => html`<div class="kad"><span class="bulat">${ikon(ik)}</span><div><b>${nilai}</b><span>${label}</span>${nota && html`<small>${nota}</small>`}</div></div>`;
export const kosong = (ayat, pose = 1) => html`<div class="kosong"><img src="/gambar/pose${pose}.webp" width="120" alt=""><p>${ayat}</p></div>`;
export const bintang = (n) => html`<span class="bintang" aria-label="${n} bintang">${[1, 2, 3].map((i) => html`<i class="${i <= n ? "on" : ""}">${ikon("bintang", 15)}</i>`)}</span>`;
export const bar = (v, label) => html`<span class="bar" role="img" aria-label="${label}: ${v}%"><i style="width:${Number(v)}%"></i></span>`;
export const status = (p) => {
  const h = (Date.now() - new Date(p.aktif)) / 6e4;
  return dalamTalian(p.aktif) ? html`<span class="tanda hijau">Dalam talian</span>` : h < 10080 ? html`<span class="tanda">${lalu(p.aktif)}</span>` : html`<span class="tanda kelabu">${lalu(p.aktif)}</span>`;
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
    <div class="isi">${orang && html`<a class="nama" href="/murid/${x.owner}${x.anak > 1 ? "?anak=" + x.anak : ""}">${x.nama}</a>`}<span><b class="buat ${x.jenis}">${buat}</b> ${apa}</span><small><span>Bab ${x.bab}</span><i> · </i><span>${jam(x.masa)}</span></small></div>
    <div class="hujung">${x.jumlah ? html`<b>${x.betul}/${x.jumlah}</b>` : ""}${x.bintang != null ? bintang(x.bintang) : ""}</div></li>`;
};
// Data yang disegarkan sendiri tidak membuang baris yang sudah dibuka dengan "Tunjuk lagi"
export function cantum(lama, baru, auto) {
  if (!auto || lama.length <= 50 || !baru.length) return { list: baru, habis: baru.length < 50 };
  const ada = new Set(baru.map((x) => x.id)), had = new Date(baru.at(-1).masa);
  return { list: [...baru, ...lama.filter((x) => !ada.has(x.id) && new Date(x.masa) <= had)] };
}
export const senaraiHari = (list, baris, luas) => ikutHari(list).map(([h, isi]) => html`<h3 class="hari">${h}</h3><ul class="senarai ${luas ? "luas" : ""}">${isi.map(baris)}</ul>`);
export const pilihan = (nama, senarai, kini) => html`<div class="cip" role="group" aria-label="${nama}">${senarai.map(([k, t]) => html`<button data-${nama}="${k}" aria-pressed="${String(k) === String(kini)}">${t}</button>`)}</div>`;
