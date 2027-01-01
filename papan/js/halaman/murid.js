import { html, lalu, hariLalu, tarikh, pesan } from "../bantu.js";
import { ikon } from "../ikon.js";
import { muka, status, kosong, pilihan } from "../komponen.js";
import { jumlahTopik } from "../kemajuan.js";
let cari = "", tapis = "semua", susun = "aktif", had = 40, data;
const ujian = { semua: () => true, aktif: (o) => hariLalu(o.aktif) < 7, senyap: (o) => hariLalu(o.aktif) >= 7, bantu: (o) => o.purata != null && o.purata < 60 };
const urut = { aktif: (a, b) => new Date(b.aktif) - new Date(a.aktif), nama: (a, b) => a.nama.localeCompare(b.nama, "ms"), bintang: (a, b) => b.bintang - a.bintang, kuiz: (a, b) => (b.purata ?? -1) - (a.purata ?? -1), daftar: (a, b) => new Date(b.daftar) - new Date(a.daftar), topik: (a, b) => b.topik - a.topik, pelekat: (a, b) => b.pelekat - a.pelekat, main: (a, b) => b.main - a.main, masuk: (a, b) => b.masuk - a.masuk };
const lajur = [["nama", "Murid"], ["aktif", "Aktif"], ["topik", "Topik"], ["bintang", "Bintang"], ["pelekat", "Pelekat"], ["kuiz", "Kuiz"], ["main", "Main", 1], ["daftar", "Daftar", 1], ["masuk", "Masuk"]];
const pilih = () => data.filter((o) => !o.cikgu && ujian[tapis](o) && (o.nama + " " + (o.emel || "")).toLowerCase().includes(cari.trim().toLowerCase())).sort(urut[susun]);
function jadual() {
  const l = pilih();
  if (!l.length) return kosong(data.some((o) => !o.cikgu) ? "Tiada murid yang sepadan." : "Belum ada murid. Senarai muncul selepas murid log masuk di JawiZ.", 2);
  return html`<p class="kira">${l.length} murid</p><div class="orang kepala-jadual" role="group" aria-label="Susun senarai"><span></span>${lajur.map(([k, t, pc]) => html`<button class="${pc ? "pc" : ""}" data-susun="${k}" aria-pressed="${k === susun}">${t}</button>`)}<span></span></div>
  <div class="orang-semua">${l.slice(0, had).map((o) => html`<a class="orang" href="/murid/${o.id}${o.no ? "?anak=" + o.no : ""}">${muka(o)}<span class="siapa"><b>${o.nama}</b><small>${o.emel}</small></span><span class="bila">${o.disekat ? html`<span class="tanda merah">Disekat</span>` : status(o)}</span>
    <span class="n"><b>${o.topik}<i>/${jumlahTopik}</i></b><small>topik</small></span><span class="n"><b>${o.bintang}</b><small>bintang</small></span><span class="n"><b>${o.pelekat}<i>/22</i></b><small>pelekat</small></span><span class="n ${o.purata != null && o.purata < 60 ? "rendah" : ""}"><b>${o.purata == null ? "–" : o.purata + "%"}</b><small>kuiz</small></span><span class="n pc"><b>${o.main}</b><small>main</small></span><span class="n pc tarikh">${tarikh(o.daftar)}</span><span class="n"><b>${o.masuk}</b><small>kali masuk</small></span>${ikon("kanan", 20)}</a>`)}</div>
  ${l.length > had && html`<button class="lembut lebar" data-lagi>Tunjuk lagi</button>`}`;
}
// Sel yang bermula dengan = + - @ boleh dijalankan oleh Excel sebagai formula
const sel = (v) => { let s = String(v ?? ""); if (/^[=+\-@\t\r]/.test(s)) s = "'" + s; return '"' + s.replaceAll('"', '""') + '"'; };
export default {
  tajuk: "Murid", segar: true,
  muat: (api) => api("peserta"),
  // Setiap anak dalam satu akaun dipaparkan sebagai seorang murid
  terima(d) { data = d.flatMap((o) => [o, ...(o.anak || []).map((a) => ({ ...o, ...a, no: a.anak }))]); },
  papar() {
    return html`<div class="atas"><h1>Murid</h1><button class="lembut" data-eksport>${ikon("turun", 20)} Excel</button></div>
    <label class="cari">${ikon("cari")}<input type="search" placeholder="Cari nama atau e-mel" aria-label="Cari nama atau e-mel" value="${cari}"></label>
    <div class="penapis">${pilihan("tapis", [["semua", "Semua"], ["aktif", "Aktif 7 hari"], ["senyap", "Tidak aktif"], ["bantu", "Kuiz bawah 60%"]], tapis)}
      <label class="susun">Susun <select>${[["aktif", "Terkini aktif"], ["nama", "Nama"], ["bintang", "Bintang"], ["kuiz", "Purata kuiz"], ["daftar", "Baru daftar"], ["topik", "Topik dibaca"], ["pelekat", "Pelekat"], ["main", "Kali main"], ["masuk", "Kali masuk"]].map(([k, t]) => html`<option value="${k}" ${k === susun ? "selected" : ""}>${t}</option>`)}</select></label></div>
    <section class="panel" id="jadual">${jadual()}</section>`;
  },
  pasang(el, ctx) {
    const lukis = () => (el.querySelector("#jadual").innerHTML = jadual());
    el.querySelector("input").addEventListener("input", (e) => { cari = e.target.value; had = 40; lukis(); });
    el.querySelector("select").addEventListener("change", (e) => { susun = e.target.value; lukis(); });
    el.addEventListener("click", async (e) => {
      const t = e.target.closest("[data-tapis]");
      if (t) { tapis = t.dataset.tapis; had = 40; el.querySelectorAll("[data-tapis]").forEach((b) => b.setAttribute("aria-pressed", b === t)); lukis(); }
      const j = e.target.closest("[data-susun]");
      if (j) { susun = el.querySelector("select").value = j.dataset.susun; lukis(); el.querySelector(`[data-susun="${susun}"]`).focus(); }
      if (e.target.closest("[data-lagi]")) { had += 40; lukis(); }
      if (e.target.closest("[data-eksport]")) {
        const l = pilih();
        if (!l.length) return pesan("Tiada murid untuk dimuat turun.");
        const baris = [["Nama", "E-mel", "Daftar", "Aktif akhir", "Topik dibaca", "Bintang", "Pelekat", "Kali main", "Kali kuiz", "Purata kuiz (%)", "Kali masuk"], ...l.map((o) => [o.nama, o.emel, tarikh(o.daftar), lalu(o.aktif), o.topik, o.bintang, o.pelekat, o.main, o.kuiz, o.purata, o.masuk])];
        const a = document.createElement("a");
        a.href = URL.createObjectURL(new Blob(["\ufeff" + baris.map((b) => b.map(sel).join(",")).join("\r\n")], { type: "text/csv" }));
        a.download = (ctx.contoh ? "contoh-" : "") + "murid-jawiz.csv"; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1e3);
        pesan(l.length + " murid dimuat turun");
      }
    });
  },
};
