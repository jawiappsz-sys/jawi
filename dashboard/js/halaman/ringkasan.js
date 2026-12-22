import { html, hariPenuh, angka, lalu, hariLalu } from "../bantu.js";
import { ikon } from "../ikon.js";
import { bab } from "../data-bab.js";
import { kad, kosong, barisAktiviti, muka, bar, pilihan } from "../komponen.js";
import { lajur } from "../carta.js";
let hari = 14;
export default {
  tajuk: "Utama", segar: true,
  async muat(api) {
    const [r, akt, orang] = await Promise.all([api("ringkasan", { p_hari: hari }), api("aktiviti", {}), api("peserta")]);
    return { r, akt, orang };
  },
  papar({ r, akt, orang }) {
    const lemah = r.bab.filter((b) => b.purata != null && b.purata < 70).sort((a, b) => a.purata - b.purata).slice(0, 5),
      popular = r.bab.filter((b) => b.main + b.kuiz + b.baca).sort((a, b) => b.main + b.kuiz + b.baca - a.main - a.kuiz - a.baca).slice(0, 5),
      paling = popular[0] ? popular[0].main + popular[0].kuiz + popular[0].baca : 1,
      perhati = orang.filter((o) => !o.cikgu && (hariLalu(o.aktif) >= 7 || (o.purata != null && o.purata < 60))).sort((a, b) => new Date(a.aktif) - new Date(b.aktif)).slice(0, 5);
    return html`<section class="muka-depan"><div><small>${hariPenuh()}</small><h1>Selamat datang, Cikgu!</h1><p>${r.aktif_hari ? html`<b>${r.aktif_hari} murid</b> belajar hari ini.` : "Belum ada murid belajar hari ini."}</p></div></section>
    <div class="kad-kad">
      ${kad("murid", angka(r.murid), "Jumlah murid", r.baharu ? r.baharu + " baharu minggu ini" : "Tiada murid baharu minggu ini")}
      ${kad("aktiviti", angka(r.aktif_minggu), "Aktif 7 hari", r.aktif_hari + " aktif hari ini")}
      ${kad("masuk", angka(r.masuk_hari), "Log masuk hari ini", "Setiap kali masuk dengan Google")}
      ${kad("kuiz", r.purata == null ? "–" : r.purata + "%", "Purata kuiz", hari + " hari lepas")}
    </div>
    <section class="panel"><div class="kepala"><h2>Aktiviti murid</h2>${pilihan("hari", [[7, "7 hari"], [14, "14 hari"], [30, "30 hari"]], hari)}</div>
      ${r.baca + r.main + r.kuiz ? lajur(r.siri) : kosong("Carta muncul selepas murid mula belajar dengan akaun Google.")}</section>
    <div class="dua utama">
      <section class="panel"><div class="kepala"><h2>Terkini</h2><a class="pautan" href="/aktiviti">Semua ${ikon("kanan", 18)}</a></div>
        ${akt.length ? html`<ul class="senarai">${akt.slice(0, 7).map((x) => barisAktiviti(x))}</ul>` : kosong("Belum ada aktiviti.")}</section>
      <div class="tindan">
        <section class="panel"><h2>Perlu perhatian</h2>
          ${perhati.length ? html`<ul class="senarai">${perhati.map((o) => html`<li class="baris">${muka(o)}<div class="isi"><a class="nama" href="/murid/${o.id}">${o.nama}</a><span>${hariLalu(o.aktif) >= 7 ? "Aktif " + lalu(o.aktif) : "Purata kuiz " + o.purata + "%"}</span></div>${ikon("kanan", 20)}</li>`)}</ul>` : html`<p class="baik">${ikon("betul", 20)} Tiada murid yang ketinggalan.</p>`}</section>
        <section class="panel"><h2>Bab paling sukar</h2>
          ${lemah.length ? html`<ul class="ukur">${lemah.map((b) => html`<li><span>Bab ${b.bab} · ${bab[b.bab - 1].tajuk}</span><b>${b.purata}%</b>${bar(b.purata, "Purata kuiz")}</li>`)}</ul>` : html`<p class="baik">${ikon("betul", 20)} Belum ada bab dengan purata kuiz bawah 70%.</p>`}</section>
        ${popular.length > 0 && html`<section class="panel"><h2>Bab paling popular</h2><ul class="ukur">${popular.map((b) => { const n = b.main + b.kuiz + b.baca; return html`<li><span>Bab ${b.bab} · ${bab[b.bab - 1].tajuk}</span><b>${n} kali</b>${bar(Math.round((n / paling) * 100), "Berbanding bab teratas")}</li>`; })}</ul></section>`}
      </div></div>`;
  },
  pasang(el, ctx) {
    el.addEventListener("click", (e) => { const b = e.target.closest("[data-hari]"); if (b) { hari = +b.dataset.hari; ctx.semula(); } });
  },
};
