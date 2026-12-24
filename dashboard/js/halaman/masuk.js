import { html, jam, pesan, kunciHari } from "../bantu.js";
import { baharu } from "../langsung.js";
import { muka, senaraiHari, kosong, kad, pilihan, cantum } from "../komponen.js";
let list = [], habis = false, siapa = "semua";
export default {
  tajuk: "Log masuk", segar: true,
  muat: (api) => api("masuk"),
  terima(d, auto) { const c = cantum(list, d, auto); list = c.list; habis = c.habis ?? habis; },
  papar() {
    const hari = list.filter((x) => kunciHari(x.masa) === kunciHari()), l = list.filter((x) => siapa === "semua" || x.cikgu === (siapa === "cikgu"));
    return html`<div class="atas"><h1>Log masuk</h1></div>
    <div class="kad-kad tiga">${kad("masuk", hari.length + (!habis && hari.length === list.length ? "+" : ""), "Log masuk hari ini")}${kad("murid", new Set(hari.map((x) => x.owner)).size, "Orang berbeza hari ini")}${kad("telefon", list.length ? Math.round((100 * list.filter((x) => /iPhone|Android/.test(x.peranti)).length) / list.length) + "%" : "–", "Guna telefon", list.length + " log masuk terkini")}</div>
    <section class="panel"><div class="kepala"><h2>Siapa yang masuk</h2>${pilihan("siapa", [["semua", "Semua"], ["murid", "Murid"], ["cikgu", "Cikgu"]], siapa)}</div>
    ${l.length ? senaraiHari(l, (x) => html`<li class="baris ${baharu.has(x.id) ? "baharu" : ""}">${muka(x)}<div class="isi"><a class="nama" href="/murid/${x.owner}">${x.nama}</a><span>${x.emel}</span><small>${x.peranti}</small></div><div class="hujung"><b>${jam(x.masa)}</b>${baharu.has(x.id) ? html`<span class="tanda hijau">Baru masuk</span>` : x.cikgu ? html`<span class="tanda ungu">Cikgu</span>` : ""}</div></li>`, true) : kosong("Belum ada log masuk. Catatan muncul setiap kali seseorang masuk dengan Google.")}
    ${!habis && html`<button class="lembut lebar" data-lagi>Tunjuk lagi</button>`}</section>`;
  },
  pasang(el, ctx) {
    el.addEventListener("click", async (e) => {
      const d = e.target.closest("button")?.dataset;
      if (d?.siapa) { siapa = d.siapa; ctx.lukis(); }
      if (d?.lagi != null) { e.target.disabled = true; try { const l = await ctx.api("masuk", { p_id: list.at(-1).id }); list.push(...l); habis = l.length < 50; ctx.lukis(); } catch { e.target.disabled = false; pesan("Tidak dapat dimuatkan. Cuba lagi."); } }
    });
  },
};
