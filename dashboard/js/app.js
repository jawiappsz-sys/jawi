// Rangka dashboard: menu, laluan halaman dan muat semula automatik
import { html, pesan } from "./bantu.js";
import { ikon } from "./ikon.js";
import { panggil, contoh } from "./api.js";
import { pasangPetua } from "./carta.js";
import ringkasan from "./halaman/ringkasan.js";
import murid from "./halaman/murid.js";
import seorang from "./halaman/seorang.js";
import aktiviti from "./halaman/aktiviti.js";
import logMasuk from "./halaman/masuk.js";
import babHalaman from "./halaman/bab.js";
const menu = [["", "Utama", "utama", ringkasan], ["murid", "Murid", "murid", murid], ["aktiviti", "Aktiviti", "aktiviti", aktiviti], ["log-masuk", "Masuk", "masuk", logMasuk], ["bab", "Bab", "bab", babHalaman]];
const app = document.getElementById("app");
let kini, nombor = 0, kemas = 0;
function rangka() {
  app.innerHTML = html`<a class="langkau" href="#isi">Terus ke kandungan</a>${contoh.on && html`<div class="jalur">Data contoh. Semua nama dan angka rekaan. <button data-tamat>Keluar</button></div>`}
  <header><a href="/" aria-label="Dashboard JawiZ"><img src="/gambar/jawiz.webp" width="92" alt=""></a><span class="cap">Dashboard</span><div><button class="bulat" data-segar aria-label="Muat semula data">${ikon("muat")}</button></div></header>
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
    if (senyap && isi.querySelector(".halaman")) return pesan("Data belum dikemas kini. Semak Internet.");
    isi.innerHTML = html`<section class="panel kosong"><img src="/gambar/pose2.webp" width="120" alt=""><h2>${e.code === "42501" ? "Dashboard ditutup" : "Data tidak dapat dibuka"}</h2><p>${e.code === "42501" ? "Laporan belum dibuka untuk paparan tanpa log masuk." : "Semak sambungan Internet, kemudian cuba lagi."}</p><button class="hijau" data-segar>${ikon("muat", 20)} Cuba lagi</button></section>`;
  }
}
function mula() {
  if (location.pathname === "/contoh") { contoh.mula(); history.replaceState(null, "", "/"); }
  rangka();
  buka(true);
}
document.addEventListener("click", async (e) => {
  const b = e.target.closest("button"), a = e.target.closest("a[href^='/']");
  if (a && !e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey) { e.preventDefault(); if (a.pathname + a.search !== location.pathname + location.search) history.pushState(null, "", a.href); return buka(true); }
  if (e.target.closest(".langkau")) { e.preventDefault(); return document.getElementById("isi").focus(); }
  if (!b) return;
  const d = b.dataset;
  if (d.tamat != null) { contoh.tamat(); location.replace("/"); }
  if (d.segar != null) { b.classList.add("pusing"); await buka(false, true); b.classList.remove("pusing"); if (Date.now() - kemas < 2000) pesan("Data terkini"); }
});
addEventListener("popstate", () => kini != null && buka(true));
// Data disegarkan setiap minit apabila halaman sedang dilihat dan tidak sedang digunakan
setInterval(() => {
  const s = typeof hal?.segar === "function" ? hal.segar() : hal?.segar;
  if (s && !document.hidden && !document.querySelector("dialog,details[open]") && !/^(INPUT|SELECT)$/.test(document.activeElement?.tagName) && Date.now() - kemas > 55e3) buka(false, true);
}, 15e3);
pasangPetua();
mula();
