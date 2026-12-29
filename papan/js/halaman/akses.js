import { html, tarikh, sahkan, pesan } from "../bantu.js";
import { ikon } from "../ikon.js";
import { muka, kad, kosong, pilihan } from "../komponen.js";
import { sesi, masuk, keluar, contoh, kodEmel } from "../api.js";
import { sekat, bukaSemula } from "../sekat.js";
const G = html`<svg viewBox="0 0 48 48" width="22" height="22" aria-hidden="true"><path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"/><path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"/><path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"/><path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"/></svg>`;
const sah = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;
// Terima senarai yang ditampal: dipisahkan baris, koma, ruang atau dalam bentuk Nama <emel>
export const pisah = (t) => {
  const semua = t.split(/[\s,;<>()"]+/).filter((x) => x.includes("@")).map((x) => x.toLowerCase());
  return { baik: [...new Set(semua.filter((x) => sah.test(x) && x.length <= 120))], salah: semua.filter((x) => !sah.test(x) || x.length > 120) };
};
let tapis = "semua", cari = "", had = 40, data;
const ujian = { semua: () => true, buka: (o) => !o.disekat, sekat: (o) => o.disekat };
function senarai() {
  const l = data.senarai.filter((o) => ujian[tapis](o) && ((o.nama || "") + " " + o.emel).toLowerCase().includes(cari.trim().toLowerCase()));
  if (!l.length) return kosong(tapis === "sekat" && !cari ? "Tiada e-mel yang disekat." : "Tiada e-mel yang sepadan.", 1);
  return html`<p class="kira">${l.length} e-mel</p><ul class="senarai akses">${l.slice(0, had).map((o) => html`<li class="baris">${muka(o, 42)}
    <div class="isi">${o.id ? html`<a class="nama" href="/murid/${o.id}">${o.nama}</a>` : html`<b class="nama">Belum daftar</b>`}<span>${o.emel}</span></div>
    <small class="bila">${o.disekat ? "Disekat " + tarikh(o.disekat) : "Daftar " + tarikh(o.daftar)}</small>
    <span class="tanda ${o.disekat ? "merah" : "hijau"}">${o.disekat ? "Disekat" : "Dibuka"}</span>
    ${o.disekat ? html`<button class="lembut" data-buka="${o.emel}" aria-label="Buka semula akses ${o.emel}">${ikon("betul", 18)} Buka semula</button>` : html`<button class="bahaya" data-sekat="${o.emel}" aria-label="Sekat ${o.emel}">${ikon("kunci", 18)} Sekat</button>`}</li>`)}</ul>
    ${l.length > had && html`<button class="lembut lebar" data-lagi>Tunjuk lagi</button>`}`;
}
const pintu = (d) => html`<div class="atas"><h1>Akses</h1></div><section class="panel pintu"><img src="/gambar/pose${d.tolak ? 2 : 0}.webp" width="130" alt="">
  <h2>${d.tolak ? "Akaun ini belum diberi kebenaran" : "Sekat e-mel yang belum membeli"}</h2>
  <p>${d.tolak ? html`<b>${d.tolak}</b> tidak boleh menyekat akses. Masuk dengan akaun lain, atau minta cikgu utama menambah e-mel ini.` : "Log masuk diperlukan di halaman ini sahaja, supaya orang lain yang ada pautan dashboard tidak boleh menyekat murid."}</p>
  <button class="google" data-google>${G} ${d.tolak ? "Guna akaun lain" : "Masuk dengan Google"}</button></section>`;
export default {
  tajuk: "Akses",
  async muat(api) {
    if (!contoh.on) {
      const s = await sesi();
      if (!s) return { pintu: true };
      if (!(await api("saya")).cikgu) return { pintu: true, tolak: s.user.email };
    }
    const [d, emel] = await Promise.all([api("akses"), kodEmel()]);
    return { ...d, emel };
  },
  terima(d) { data = d; },
  papar(d, ctx) {
    if (d.pintu) return pintu(d);
    const n = d.senarai.filter((o) => o.disekat).length;
    return html`<div class="atas"><h1>Akses</h1>${!ctx.contoh && html`<button class="lembut" data-keluar title="${d.saya}">${ikon("keluar", 20)} Log keluar</button>`}</div>
    <div class="kad-kad tiga">${kad("murid", d.senarai.filter((o) => o.id).length, "Murid berdaftar")}${kad("betul", d.senarai.length - n, "Akses dibuka")}${kad("kunci", n, "Disekat")}</div>
    <div class="akses-dua"><section class="panel"><h2>Senarai e-mel</h2>
      <label class="cari dalam">${ikon("cari")}<input type="search" placeholder="Cari nama atau e-mel" aria-label="Cari nama atau e-mel" value="${cari}"></label>
      <div class="penapis dalam">${pilihan("tapis", [["semua", "Semua"], ["buka", "Dibuka"], ["sekat", "Disekat"]], tapis)}</div><div id="senarai">${senarai()}</div></section>
    <div class="tindan"><form class="panel borang" data-borang="sekat"><h2>Sekat e-mel</h2><label>E-mel murid<textarea rows="5" required placeholder="nama@gmail.com
nama@yahoo.com" autocomplete="off" spellcheck="false"></textarea></label>
      <p class="nota">Boleh tampal banyak e-mel sekali gus. E-mel yang belum mendaftar juga boleh disekat.</p><button class="bahaya lebar">${ikon("kunci", 20)} Sekat</button></form>
    <section class="panel"><h2>Cara murid log masuk</h2><p>Murid diminta menggunakan <b>e-mel yang sama semasa pembelian</b>. ${d.emel ? "Gmail masuk melalui butang Google. Yahoo, Outlook dan e-mel lain menerima kod melalui e-mel, tanpa kata laluan." : "Buat masa ini hanya akaun Google boleh masuk. Log masuk dengan Yahoo dan e-mel lain belum dihidupkan."}</p><p class="nota">Jika murid tidak dapat masuk, semak ejaan e-mel pembelian mereka${d.emel ? " dan minta mereka melihat folder Spam" : ""}.</p></section>
    <section class="panel"><h2>Boleh menyekat</h2><ul class="senarai">${d.cikgu.map((c) => html`<li class="baris"><div class="isi"><b class="nama">${c.emel}</b>${c.utama && html`<span class="tanda ungu">Cikgu utama</span>`}</div>${d.utama && !c.utama && html`<button class="kecil" data-buang="${c.emel}" aria-label="Buang kebenaran ${c.emel}">${ikon("buang", 20)}</button>`}</li>`)}</ul>
      ${d.utama && html`<form class="borang" data-borang="cikgu"><label>Tambah cikgu<input type="email" required maxlength="120" autocomplete="off" placeholder="nama@gmail.com"></label><button class="lembut lebar">${ikon("tambah", 20)} Tambah</button></form>`}</section></div></div>`;
  },
  pasang(el, ctx) {
    const lukis = () => (el.querySelector("#senarai").innerHTML = senarai());
    el.querySelector("input[type=search]")?.addEventListener("input", (e) => { cari = e.target.value; had = 40; lukis(); });
    el.addEventListener("submit", async (e) => {
      e.preventDefault();
      const b = e.target.querySelector("button");
      if (e.target.dataset.borang === "sekat") {
        const { baik, salah } = pisah(e.target.querySelector("textarea").value);
        if (salah.length) return pesan("Semak semula: " + salah.slice(0, 3).join(", "));
        if (!baik.length) return pesan("Taip sekurang-kurangnya satu e-mel.");
        if (baik.length > 500) return pesan("Had 500 e-mel sekali. Bahagikan senarai ini.");
        b.disabled = true;
        await sekat(ctx, baik);
        b.disabled = false;
        return;
      }
      const emel = e.target.querySelector("input").value.trim();
      b.disabled = true;
      try { await ctx.api("tambah_cikgu", { p_emel: emel }); pesan(emel + " kini boleh menyekat akses"); await ctx.semula(); } catch { b.disabled = false; pesan("Belum ditambah. Semak e-mel dan cuba lagi."); }
    });
    el.addEventListener("click", async (e) => {
      const b = e.target.closest("button"), d = b?.dataset;
      if (!b) return;
      if (d.tapis) { tapis = d.tapis; had = 40; el.querySelectorAll("[data-tapis]").forEach((x) => x.setAttribute("aria-pressed", x === b)); lukis(); }
      if (d.lagi != null) { had += 40; lukis(); }
      if (d.sekat) sekat(ctx, [d.sekat]);
      if (d.buka) { b.disabled = true; await bukaSemula(ctx, d.buka); b.disabled = false; }
      if (d.google != null) { b.disabled = true; masuk().catch(() => { b.disabled = false; pesan("Log masuk gagal. Cuba lagi."); }); }
      if (d.keluar != null) { await keluar().catch(() => {}); ctx.semula(); }
      if (d.buang && (await sahkan("Buang kebenaran?", d.buang + " tidak lagi boleh menyekat akses.", "Ya, buang"))) {
        try { await ctx.api("buang_cikgu", { p_emel: d.buang }); pesan("Kebenaran dibuang"); ctx.semula(); } catch { pesan("Belum dibuang. Cuba lagi."); }
      }
    });
  },
};
