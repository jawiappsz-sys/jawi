import { html } from "../bantu.js";
import { bab } from "../data-bab.js";
import { bar } from "../komponen.js";
let susun = "bab";
const urut = { bab: (a, b) => a.bab - b.bab, sukar: (a, b) => (a.purata ?? 101) - (b.purata ?? 101), popular: (a, b) => b.murid - a.murid || b.main - a.main };
export default {
  tajuk: "Bab", segar: true,
  muat: (api) => api("ringkasan", { p_hari: 30 }),
  papar(r) {
    return html`<div class="atas"><h1>Laporan 22 bab</h1><label class="susun">Susun <select>${[["bab", "Ikut bab"], ["sukar", "Paling sukar"], ["popular", "Paling popular"]].map(([k, t]) => html`<option value="${k}" ${k === susun ? "selected" : ""}>${t}</option>`)}</select></label></div>
    <section class="panel"><ul class="bab-senarai">${r.bab.toSorted(urut[susun]).map((x) => { const b = bab[x.bab - 1]; return html`<li><img src="/gambar/ch${x.bab}.webp" width="54" height="54" alt="" loading="lazy"><div class="siapa"><small>BAB ${x.bab} · ${b.game}</small><b>${b.tajuk}</b></div>
      <span class="n"><b>${x.murid}</b><small>murid</small></span><span class="n"><b>${x.baca}</b><small>baca</small></span><span class="n"><b>${x.main}</b><small>main</small></span><span class="n"><b>${x.kuiz}</b><small>kuiz</small></span>
      <div class="purata"><span>Purata kuiz <b>${x.purata == null ? "belum ada" : x.purata + "%"}</b></span>${bar(x.purata ?? 0, "Purata kuiz")}</div></li>`; })}</ul></section>`;
  },
  pasang(el, ctx) { el.querySelector("select").addEventListener("change", (e) => { susun = e.target.value; ctx.lukis(); }); },
};
