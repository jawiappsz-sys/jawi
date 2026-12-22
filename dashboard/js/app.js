// Rangka dashboard: log masuk, menu, laluan halaman dan muat semula automatik
import { html, pesan } from "./bantu.js";
import { ikon } from "./ikon.js";
import { panggil, sesi, googleSedia, masuk, keluar, contoh } from "./api.js";
import { pasangPetua } from "./carta.js";
import ringkasan from "./halaman/ringkasan.js";
import murid from "./halaman/murid.js";
import seorang from "./halaman/seorang.js";
import aktiviti from "./halaman/aktiviti.js";
import logMasuk from "./halaman/masuk.js";
import babHalaman from "./halaman/bab.js";
import cikgu from "./halaman/cikgu.js";
const menu = [["", "Utama", "utama", ringkasan], ["murid", "Murid", "murid", murid], ["aktiviti", "Aktiviti", "aktiviti", aktiviti], ["log-masuk", "Masuk", "masuk", logMasuk], ["bab", "Bab", "bab", babHalaman], ["cikgu", "Cikgu", "cikgu", cikgu]];
const app = document.getElementById("app");
let saya, kini, nombor = 0, kemas = 0;
const G = html`<svg viewBox="0 0 48 48" width="22" height="22" aria-hidden="true"><path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"/><path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"/><path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"/><path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"/></svg>`;

function pintu({ google, ditolak }) {
  document.title = "Dashboard JawiZ";
  app.innerHTML = html`<main class="pintu"><section class="panel"><img class="maskot" src="/gambar/pose${ditolak ? 2 : 0}.webp" width="150" alt=""><img src="/gambar/jawiz.webp" width="150" alt="JawiZ by Teacher ila">
    ${ditolak ? html`<h1>Akaun ini bukan akaun cikgu</h1><p><b>${ditolak}</b> belum diberi akses. Minta cikgu utama menambah e-mel ini, atau masuk dengan akaun lain.</p><button class="google" data-tukar>${G} Guna akaun lain</button>`
      : html`<h1>Dashboard cikgu</h1><p>Lihat siapa yang masuk, apa yang dipelajari dan bab yang perlu dibantu.</p>
      ${google ? html`<button class="google" data-masuk>${G} Masuk dengan Google</button>` : html`<p class="belum">Log masuk Google belum dihidupkan dalam Supabase. Data sebenar boleh dibuka selepas itu.</p>`}`}
    <button class="${google || ditolak ? "lembut" : "hijau"} lebar" data-contoh>${ikon("mata", 20)} Lihat contoh dashboard</button><p class="nota">Contoh menggunakan nama dan angka rekaan.</p></section></main>`;
}
function rangka() {
  app.innerHTML = html`<a class="langkau" href="#isi">Terus ke kandungan</a>${contoh.on && html`<div class="jalur">Data contoh. Semua nama dan angka rekaan. <button data-tamat>Keluar</button></div>`}
  <header><a href="/" aria-label="Dashboard JawiZ"><img src="/gambar/jawiz.webp" width="92" alt=""></a><span class="cap">Dashboard</span><div><button class="bulat" data-segar aria-label="Muat semula data">${ikon("muat")}</button><button class="bulat" data-keluar aria-label="Log keluar">${ikon("keluar")}</button></div></header>
  <div class="badan"><nav aria-label="Menu utama">${menu.map(([k, t, ik]) => html`<a href="/${k}" data-menu="${k}">${ikon(ik, 23)}<span>${t}</span></a>`)}</nav><main id="isi" tabindex="-1"></main></div>`;
}
const cariLaluan = () => {
  const [a = "", b] = location.pathname.split("/").filter(Boolean);
  if (a === "murid" && b) return [seorang, "murid", b];
  const m = menu.find(([k]) => k === a);
  return m && !b ? [m[3], a] : [null, ""];
};
const ctx = {
  api: panggil,
  get saya() { return saya; },
  get contoh() { return contoh.on; },
  pergi(u) { history.pushState(null, "", u); buka(true); },
  semula: () => buka(false, true),
  lukis: () => lukis(),
};
let data, hal;
// Setiap lukisan memakai bekas baharu supaya pendengar lama tidak bertindan
function lukis() {
  const isi = document.getElementById("isi"), el = document.createElement("div");
  el.className = "halaman";
  el.innerHTML = hal.papar(data, ctx);
  isi.replaceChildren(el);
  hal.pasang?.(el, ctx);
}
async function buka(baharu, senyap) {
  const n = ++nombor, [h, k, id] = cariLaluan(), isi = document.getElementById("isi");
  if (!h) { history.replaceState(null, "", "/"); return buka(true); }
  document.querySelectorAll("[data-menu]").forEach((a) => (a.dataset.menu === k ? a.setAttribute("aria-current", "page") : a.removeAttribute("aria-current")));
  document.title = h.tajuk + " • Dashboard JawiZ";
  if (!senyap) isi.innerHTML = html`<div class="rangka-muat" role="status" aria-label="Memuatkan"><i></i><i></i><i></i></div>`;
  if (baharu) scrollTo(0, 0);
  try {
    const d = await h.muat(panggil, id, new URLSearchParams(location.search));
    if (n !== nombor) return;
    data = d; hal = h; kini = k; kemas = Date.now();
    lukis();
    if (baharu) isi.focus({ preventScroll: true });
  } catch (e) {
    if (n !== nombor) return;
    if (e.code === "42501") return mula();
    if (senyap && isi.querySelector(".halaman")) return pesan("Data belum dikemas kini. Semak Internet.");
    isi.innerHTML = html`<section class="panel kosong"><img src="/gambar/pose2.webp" width="120" alt=""><h2>Data tidak dapat dibuka</h2><p>Semak sambungan Internet, kemudian cuba lagi.</p><button class="hijau" data-segar>${ikon("muat", 20)} Cuba lagi</button></section>`;
  }
}
async function mula() {
  if (location.pathname === "/contoh") { contoh.mula(); history.replaceState(null, "", "/"); }
  try {
    if (!contoh.on) {
      const s = await sesi();
      if (!s) return pintu({ google: await googleSedia() });
      saya = await panggil("saya");
      if (!saya.cikgu) return pintu({ google: true, ditolak: s.user.email });
    } else saya = { cikgu: true, utama: true, emel: "cikgu.ila@example.com" };
    rangka();
    buka(true);
  } catch {
    app.innerHTML = html`<main class="pintu"><section class="panel"><img class="maskot" src="/gambar/pose2.webp" width="150" alt=""><h1>Tidak dapat bersambung</h1><p>Semak Internet, kemudian cuba lagi.</p><button class="hijau lebar" data-ulang>${ikon("muat", 20)} Cuba lagi</button></section></main>`;
  }
}
document.addEventListener("click", async (e) => {
  const b = e.target.closest("button"), a = e.target.closest("a[href^='/']");
  if (a && !e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey) { e.preventDefault(); if (a.pathname + a.search !== location.pathname + location.search) history.pushState(null, "", a.href); return buka(true); }
  if (e.target.closest(".langkau")) { e.preventDefault(); return document.getElementById("isi").focus(); }
  if (!b) return;
  const d = b.dataset;
  if (d.masuk != null) { b.disabled = true; masuk().catch(() => { b.disabled = false; pesan("Log masuk gagal. Cuba lagi."); }); }
  if (d.tukar != null) { await keluar(); masuk().catch(() => mula()); }
  if (d.contoh != null) { contoh.mula(); history.replaceState(null, "", "/"); mula(); }
  if (d.tamat != null || d.keluar != null) { if (contoh.on) contoh.tamat(); else await keluar(); location.replace("/"); }
  if (d.segar != null) { b.classList.add("pusing"); await buka(false, true); b.classList.remove("pusing"); if (Date.now() - kemas < 2000) pesan("Data terkini"); }
  if (d.ulang != null) mula();
});
addEventListener("popstate", () => kini != null && buka(true));
// Data disegarkan setiap minit apabila halaman sedang dilihat dan tidak sedang digunakan
setInterval(() => {
  const s = typeof hal?.segar === "function" ? hal.segar() : hal?.segar;
  if (s && !document.hidden && !document.querySelector("dialog,details[open]") && !/^(INPUT|SELECT)$/.test(document.activeElement?.tagName) && Date.now() - kemas > 55e3) buka(false, true);
}, 15e3);
pasangPetua();
mula();
