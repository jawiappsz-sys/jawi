import { html, pesan } from "../bantu.js";
import { barisAktiviti, barisCatatan, senaraiHari, kosong, pilihan } from "../komponen.js";
import { bab } from "../data-bab.js";
let siapa = "murid", jenis = "", noBab = "", list = [], catatan = [], habis = false, hos;
const hujah = () => ({ p_cikgu: siapa === "cikgu", p_jenis: jenis || null, p_bab: noBab ? +noBab : null });
export default {
  tajuk: "Aktiviti", segar: () => list.length <= 50,
  async muat(api, _, tanya) {
    if (tanya.get("siapa")) siapa = tanya.get("siapa") === "cikgu" ? "cikgu" : "murid";
    const [l, c] = await Promise.all([api("aktiviti", hujah()), siapa === "cikgu" ? api("cikgu") : null]);
    list = l; habis = l.length < 50; catatan = c?.catatan || [];
  },
  papar() {
    const belajar = html`<section class="panel">${siapa === "cikgu" && html`<h2>Belajar di JawiZ</h2>`}
      <div class="penapis dalam">${pilihan("jenis", [["", "Semua"], ["baca", "Baca"], ["main", "Main"], ["kuiz", "Kuiz"]], jenis)}<label class="susun">Bab <select><option value="">Semua bab</option>${bab.map((b) => html`<option value="${b.id}" ${String(b.id) === noBab ? "selected" : ""}>${b.id}. ${b.tajuk}</option>`)}</select></label></div>
      ${list.length ? senaraiHari(list, (x) => barisAktiviti(x), siapa === "murid") : kosong(siapa === "cikgu" ? "Cikgu belum mencuba pelajaran dengan akaun sendiri." : "Tiada aktiviti untuk pilihan ini.")}
      ${!habis && html`<button class="lembut lebar" data-lagi>Tunjuk lagi</button>`}</section>`;
    return html`<div class="atas"><h1>Aktiviti</h1></div>
    <div class="tab" role="group" aria-label="Aktiviti siapa"><button data-siapa="murid" aria-pressed="${siapa === "murid"}">Aktiviti murid</button><button data-siapa="cikgu" aria-pressed="${siapa === "cikgu"}">Aktiviti cikgu</button></div>
    ${siapa === "cikgu" ? html`<div class="dua"><section class="panel"><h2>Dalam dashboard</h2>${catatan.length ? senaraiHari(catatan, barisCatatan) : kosong("Belum ada catatan.")}</section>${belajar}</div>` : belajar}`;
  },
  pasang(el, ctx) {
    el.querySelector("select").addEventListener("change", (e) => { noBab = e.target.value; ctx.semula(); });
    el.addEventListener("click", async (e) => {
      const d = e.target.closest("button")?.dataset;
      if (!d) return;
      if (d.siapa) { siapa = d.siapa; history.replaceState(null, "", "/aktiviti?siapa=" + siapa); ctx.semula(); }
      if (d.jenis != null) { jenis = d.jenis; ctx.semula(); }
      if (d.lagi != null) {
        e.target.disabled = true;
        const z = list.at(-1);
        try { const l = await ctx.api("aktiviti", { ...hujah(), p_masa: z.masa, p_id: z.id }); list.push(...l); habis = l.length < 50; ctx.lukis(); } catch { e.target.disabled = false; pesan("Tidak dapat dimuatkan. Cuba lagi."); }
      }
    });
  },
};
