// Rangka dashboard: menu, laluan halaman dan muat semula automatik
import { html, pesan } from "./bantu.js";
import { ikon } from "./ikon.js";
import { panggil, contoh } from "./api.js";
import { pasangPetua } from "./carta.js";
import { pantau, sambung } from "./langsung.js";
import ringkasan from "./halaman/ringkasan.js";
import murid from "./halaman/murid.js";
import seorang from "./halaman/seorang.js";
import aktiviti from "./halaman/aktiviti.js";
import logMasuk from "./halaman/masuk.js";
import babHalaman from "./halaman/bab.js";
import akses from "./halaman/akses.js";
const menu = [["", "Utama", "utama", ringkasan], ["murid", "Murid", "murid", murid], ["aktiviti", "Aktiviti", "aktiviti", aktiviti], ["log-masuk", "Masuk", "masuk", logMasuk], ["bab", "Bab", "bab", babHalaman], ["akses", "Akses", "kunci", akses]];
const app = document.getElementById("app");
let kini, nombor = 0, kemas = 0, sibuk = 0, kunci = "", dilukis = 0, disentuh = 0;
function rangka() {
  app.innerHTML = html`<a class="langkau" href="#isi">Terus ke kandungan</a>${contoh.on && html`<div class="jalur">Data contoh. Semua nama dan angka rekaan. <button data-tamat>Keluar</button></div>`}
  <header><a href="/" aria-label="Dashboard JawiZ"><img src="/gambar/jawiz.webp" width="92" alt=""></a><span class="cap">Dashboard</span><div><span class="langsung" data-langsung><i></i><span>Langsung</span></span><button class="bulat" data-segar aria-label="Muat semula data">${ikon("muat")}</button></div></header>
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
  const isi = document.getElementById("isi"), el = document.createElement("div"), pulih = ingatFokus(isi), terbuka = !!isi.querySelector("details[open]");
  el.className = "halaman";
  el.innerHTML = hal.papar(data, ctx);
  isi.replaceChildren(el);
  hal.pasang?.(el, ctx);
  if (terbuka) el.querySelector("details")?.setAttribute("open", "");
  document.getElementById("petua").hidden = true;
  pulih();
  dilukis = Date.now();
}
// Kursor dan pilihan papan kekunci kekal di tempat yang sama selepas data disegarkan
function ingatFokus(isi) {
  const f = document.activeElement, boleh = "a,button,input,select";
  if (!f || !isi.contains(f) || !f.matches(boleh)) return () => {};
  const href = f.getAttribute("href"), no = [...isi.querySelectorAll(boleh)].indexOf(f), a = f.tagName === "INPUT" ? f.selectionStart : null, b = a == null ? null : f.selectionEnd;
  return () => {
    const semua = [...isi.querySelectorAll(boleh)], g = href ? semua.find((x) => x.getAttribute("href") === href) : semua[no]?.tagName === f.tagName ? semua[no] : null;
    g?.focus({ preventScroll: true });
    if (g && a != null) g.setSelectionRange(a, b);
  };
}
// auto: disegarkan sendiri. Halaman hanya dilukis semula jika datanya berubah, atau setiap minit untuk "5 minit lalu".
async function buka(baharu, senyap, auto) {
  const n = ++nombor, [h, k, id] = cariLaluan(), isi = document.getElementById("isi");
  if (!h) { history.replaceState(null, "", "/"); return buka(true); }
  document.querySelectorAll("[data-menu]").forEach((a) => (a.dataset.menu === k ? a.setAttribute("aria-current", "page") : a.removeAttribute("aria-current")));
  document.title = h.tajuk + " • Dashboard JawiZ";
  if (!senyap) isi.innerHTML = html`<div class="rangka-muat" role="status" aria-label="Memuatkan"><i></i><i></i><i></i></div>`;
  if (baharu) scrollTo(0, 0);
  if (!auto) sibuk++;
  try {
    const d = await h.muat(panggil, id, new URLSearchParams(location.search));
    if (n !== nombor) return;
    data = d; hal = h; kini = k; kemas = Date.now();
    h.terima?.(d, auto);
    sambung(true);
    const s = JSON.stringify(d);
    if (!auto || s !== kunci || Date.now() - dilukis > 55e3) lukis();
    kunci = s;
    if (baharu) isi.focus({ preventScroll: true });
  } catch (e) {
    if (n !== nombor) return;
    if (auto) throw e;
    kunci = "";
    if (senyap && isi.querySelector(".halaman")) return pesan("Data belum dikemas kini. Semak Internet.");
    isi.innerHTML = html`<section class="panel kosong"><img src="/gambar/pose2.webp" width="120" alt=""><h2>${e.code === "42501" ? "Dashboard ditutup" : "Data tidak dapat dibuka"}</h2><p>${e.code === "42501" ? "Laporan belum dibuka untuk paparan tanpa log masuk. Cikgu boleh masuk di halaman Akses." : "Semak sambungan Internet, kemudian cuba lagi."}</p><button class="hijau" data-segar>${ikon("muat", 20)} Cuba lagi</button></section>`;
  } finally { if (!auto) sibuk--; }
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
// Jangan ganggu cikgu yang sedang menaip, memilih, menyalin atau menekan butang; cuba lagi pada denyut seterusnya
for (const e of ["pointerdown", "pointerover", "keydown", "input"]) addEventListener(e, () => (disentuh = Date.now()), true);
function digunakan() {
  const t = Date.now() - disentuh, f = document.activeElement?.tagName;
  return t < 1000 || (f === "INPUT" && t < 3000) || (f === "SELECT" && t < 15e3) || (t < 2e4 && !!getSelection()?.toString()) || (t < 15e3 && !document.getElementById("petua").hidden) || !!document.querySelector("dialog");
}
pasangPetua();
mula();
pantau({
  umurHalaman: () => Date.now() - kemas,
  segarkan: async () => {
    if (sibuk || (hal && !hal.segar)) return;
    if (digunakan()) return void (kemas = 0);
    await buka(false, true, true);
  },
});
