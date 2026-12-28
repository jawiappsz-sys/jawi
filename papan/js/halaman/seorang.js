import { html, tarikh, jam, lalu } from "../bantu.js";
import { ikon } from "../ikon.js";
import { muka, kad, status, barisAktiviti, senaraiHari, kosong, bar, bintang } from "../komponen.js";
import { sekat, bukaSemula } from "../sekat.js";
import { ikutBab, jumlahTopik } from "../kemajuan.js";
let o;
export default {
  tajuk: "Rekod murid", induk: "murid", segar: true,
  async muat(api, id) { o = /^[0-9a-f-]{36}$/i.test(id) ? await api("seorang", { p_id: id }) : null; return o; },
  papar(o) {
    if (!o) return html`<a class="kembali" href="/murid">${ikon("kembali")} Murid</a><section class="panel">${kosong("Murid ini tidak ditemui. Akaunnya mungkin sudah dipadam.", 2)}</section>`;
    const b = ikutBab(o.kemajuan), kuiz = b.filter((x) => x.kuiz), siap = b.filter((x) => x.kuiz?.stars === 3).length,
      jumlah = Object.values(o.kemajuan).reduce((n, v) => n + (v?.stars || 0), 0), mula = b.filter((x) => x.peratus > 0);
    return html`<a class="kembali" href="/murid">${ikon("kembali")} Murid</a>
    <section class="panel profil">${muka(o, 84)}<div><h1>${o.nama}</h1><p>${o.emel}</p><p>${status(o)} <span class="tanda">Daftar ${tarikh(o.daftar)}</span>${o.disekat && html` <span class="tanda merah">Disekat</span>`}</p></div>
    ${o.cikgu ? "" : o.disekat == null ? html`<a class="lembut tindakan" href="/akses">${ikon("kunci", 20)} Sekat akses</a>` : o.disekat ? html`<button class="lembut tindakan" data-buka>${ikon("betul", 20)} Buka semula akses</button>` : html`<button class="bahaya tindakan" data-sekat>${ikon("kunci", 20)} Sekat akses</button>`}</section>
    <div class="kad-kad">${kad("bab", html`${b.reduce((n, x) => n + x.baca, 0)}<i>/${jumlahTopik}</i>`, "Topik dibaca")}${kad("bintang", jumlah, "Bintang")}${kad("pelekat", html`${siap}<i>/22</i>`, "Pelekat")}${kad("kuiz", kuiz.length ? Math.round((100 * kuiz.reduce((n, x) => n + x.kuiz.hits, 0)) / kuiz.reduce((n, x) => n + x.kuiz.total, 0)) + "%" : "–", "Kuiz terakhir", kuiz.length + " bab dijawab")}</div>
    <section class="panel"><h2>Kemajuan 22 bab</h2><p class="nota">${mula.length ? mula.length + " bab sudah dimulakan." : "Belum mula mana-mana bab."}</p>
      <ul class="bab-grid">${b.map((x) => html`<li class="${x.peratus ? "" : "belum"}"><img src="/gambar/ch${x.id}.webp" width="48" height="48" alt="" loading="lazy"><div><small>BAB ${x.id}</small><b>${x.tajuk}</b>${bar(x.peratus, "Kemajuan")}<span>${x.baca}/${x.topik.length} topik${x.dimain ? " · main" : ""}${x.kuiz ? " · kuiz " + x.kuiz.hits + "/" + x.kuiz.total : ""}</span></div><strong>${x.peratus}%</strong></li>`)}</ul></section>
    <div class="dua"><section class="panel"><h2>Sejarah aktiviti</h2>${o.sejarah.length ? senaraiHari(o.sejarah, (x) => barisAktiviti(x, false)) : kosong("Belum ada aktiviti.")}</section>
      <div class="tindan"><section class="panel"><h2>Log masuk</h2>${o.masuk.length ? html`<ul class="senarai">${o.masuk.map((m) => html`<li class="baris"><span class="bulat jenis">${ikon(/iPhone|Android/.test(m.peranti) ? "telefon" : "komputer")}</span><div class="isi"><b class="nama">${m.peranti}</b><span>${lalu(m.masa)} · ${tarikh(m.masa)}, ${jam(m.masa)}</span></div></li>`)}</ul>` : kosong("Belum ada catatan log masuk.")}</section></div></div>`;
  },
  pasang(el, ctx) {
    el.querySelector("[data-sekat]")?.addEventListener("click", () => sekat(ctx, [o.emel]));
    el.querySelector("[data-buka]")?.addEventListener("click", () => bukaSemula(ctx, o.emel));
  },
};
