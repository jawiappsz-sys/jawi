import { html, tarikh, jam, lalu, sahkan, pesan } from "../bantu.js";
import { ikon } from "../ikon.js";
import { muka, kad, status, barisAktiviti, senaraiHari, kosong, bar, bintang } from "../komponen.js";
import { ikutBab, jumlahTopik } from "../kemajuan.js";
let o;
export default {
  tajuk: "Rekod murid", induk: "murid",
  async muat(api, id) { o = /^[0-9a-f-]{36}$/i.test(id) ? await api("seorang", { p_id: id }) : null; return o; },
  papar(o, ctx) {
    if (!o) return html`<a class="kembali" href="/murid">${ikon("kembali")} Murid</a><section class="panel">${kosong("Murid ini tidak ditemui. Akaunnya mungkin sudah dipadam.", 2)}</section>`;
    const b = ikutBab(o.kemajuan), kuiz = b.filter((x) => x.kuiz), siap = b.filter((x) => x.kuiz?.stars === 3).length,
      jumlah = Object.values(o.kemajuan).reduce((n, v) => n + (v?.stars || 0), 0), mula = b.filter((x) => x.peratus > 0);
    return html`<a class="kembali" href="${o.cikgu ? "/cikgu" : "/murid"}">${ikon("kembali")} ${o.cikgu ? "Cikgu" : "Murid"}</a>
    <section class="panel profil">${muka(o, 84)}<div><h1>${o.nama}</h1><p>${o.emel}</p><p>${status(o)} <span class="tanda">Daftar ${tarikh(o.daftar)}</span></p></div></section>
    <div class="kad-kad">${kad("bab", html`${b.reduce((n, x) => n + x.baca, 0)}<i>/${jumlahTopik}</i>`, "Topik dibaca")}${kad("bintang", jumlah, "Bintang")}${kad("pelekat", html`${siap}<i>/22</i>`, "Pelekat")}${kad("kuiz", kuiz.length ? Math.round((100 * kuiz.reduce((n, x) => n + x.kuiz.hits, 0)) / kuiz.reduce((n, x) => n + x.kuiz.total, 0)) + "%" : "–", "Kuiz terakhir", kuiz.length + " bab dijawab")}</div>
    <section class="panel"><h2>Kemajuan 22 bab</h2><p class="nota">${mula.length ? mula.length + " bab sudah dimulakan." : "Belum mula mana-mana bab."}</p>
      <ul class="bab-grid">${b.map((x) => html`<li class="${x.peratus ? "" : "belum"}"><img src="/gambar/ch${x.id}.webp" width="48" height="48" alt="" loading="lazy"><div><small>BAB ${x.id}</small><b>${x.tajuk}</b>${bar(x.peratus, "Kemajuan")}<span>${x.baca}/${x.topik.length} topik${x.dimain ? " · main" : ""}${x.kuiz ? " · kuiz " + x.kuiz.hits + "/" + x.kuiz.total : ""}</span></div><strong>${x.peratus}%</strong></li>`)}</ul></section>
    <div class="dua"><section class="panel"><h2>Sejarah aktiviti</h2>${o.sejarah.length ? senaraiHari(o.sejarah, (x) => barisAktiviti(x, false)) : kosong("Belum ada aktiviti.")}</section>
      <div class="tindan"><section class="panel"><h2>Log masuk</h2>${o.masuk.length ? html`<ul class="senarai">${o.masuk.map((m) => html`<li class="baris"><span class="bulat jenis">${ikon(/iPhone|Android/.test(m.peranti) ? "telefon" : "komputer")}</span><div class="isi"><b class="nama">${m.peranti}</b><span>${lalu(m.masa)} · ${tarikh(m.masa)}, ${jam(m.masa)}</span></div></li>`)}</ul>` : kosong("Belum ada catatan log masuk.")}</section>
      ${ctx.saya.utama && !o.cikgu && html`<button class="bahaya lebar" data-padam>${ikon("buang", 20)} Padam murid ini</button>`}</div></div>`;
  },
  pasang(el, ctx) {
    el.querySelector("[data-padam]")?.addEventListener("click", async () => {
      if (!(await sahkan("Padam " + o.nama + "?", "Akaun, bintang dan semua rekod " + o.emel + " akan dipadam selama-lamanya.", "Ya, padam"))) return;
      try { await ctx.api("padam_peserta", { p_id: o.id }); pesan(o.nama + " sudah dipadam"); ctx.pergi("/murid"); } catch { pesan("Belum dipadam. Semak Internet dan cuba lagi."); }
    });
  },
};
