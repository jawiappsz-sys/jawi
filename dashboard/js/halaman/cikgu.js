import { html, lalu, sahkan, pesan } from "../bantu.js";
import { ikon } from "../ikon.js";
import { muka, barisCatatan, senaraiHari, kosong } from "../komponen.js";
export default {
  tajuk: "Cikgu",
  muat: (api) => api("cikgu"),
  papar(r, ctx) {
    return html`<div class="atas"><h1>Cikgu</h1></div>
    <div class="dua"><div class="tindan"><section class="panel"><h2>Boleh buka dashboard</h2><ul class="senarai">${r.senarai.map((c) => html`<li class="baris">${muka(c)}<div class="isi"><b class="nama">${c.emel}</b><span>${c.buka_akhir ? "Buka dashboard " + lalu(c.buka_akhir).toLowerCase() : "Belum pernah buka dashboard"}</span>${c.utama ? html`<span class="tanda ungu">Cikgu utama</span>` : ""}</div>${ctx.saya.utama && !c.utama ? html`<button class="kecil" data-buang="${c.emel}" aria-label="Buang akses ${c.emel}">${ikon("buang", 20)}</button>` : ""}</li>`)}</ul></section>
    ${ctx.saya.utama ? html`<form class="panel borang"><h2>Tambah cikgu</h2><p class="nota">Cikgu boleh melihat semua laporan. Hanya cikgu utama boleh menambah cikgu dan memadam murid.</p><label>E-mel Google cikgu<input type="email" required maxlength="120" autocomplete="off" placeholder="nama@gmail.com"></label><button class="hijau lebar">${ikon("tambah", 20)} Beri akses</button></form>` : html`<p class="nota terang">Hanya cikgu utama boleh menambah atau membuang cikgu.</p>`}</div>
    <section class="panel"><h2>Catatan dashboard</h2>${r.catatan.length ? senaraiHari(r.catatan, barisCatatan) : kosong("Belum ada catatan.")}</section></div>`;
  },
  pasang(el, ctx) {
    el.querySelector("form")?.addEventListener("submit", async (e) => {
      e.preventDefault();
      const i = e.target.querySelector("input"), b = e.target.querySelector("button"), emel = i.value.trim();
      b.disabled = true;
      try { await ctx.api("tambah_cikgu", { p_emel: emel }); pesan(emel + " kini boleh membuka dashboard"); ctx.semula(); } catch { b.disabled = false; pesan("Belum ditambah. Semak e-mel dan cuba lagi."); }
    });
    el.addEventListener("click", async (e) => {
      const emel = e.target.closest("[data-buang]")?.dataset.buang;
      if (!emel || !(await sahkan("Buang akses?", emel + " tidak lagi boleh membuka dashboard. Akaun JawiZ miliknya kekal.", "Ya, buang akses"))) return;
      try { await ctx.api("buang_cikgu", { p_emel: emel }); pesan("Akses dibuang"); ctx.semula(); } catch { pesan("Belum dibuang. Cuba lagi."); }
    });
  },
};
