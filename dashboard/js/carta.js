// Carta lajur bertindan: baca, main dan kuiz bagi setiap hari
import { html, pendek, angka } from "./bantu.js";
export const siriNama = [["baca", "Baca topik"], ["main", "Main game"], ["kuiz", "Jawab kuiz"]];
const atas = (n) => { for (const s of [5, 10, 20, 50, 100, 200, 500, 1e3, 2e3, 5e3, 1e4, 1e5]) if (n <= s) return s; return n; };
export function lajur(siri) {
  const maks = atas(Math.max(1, ...siri.map((d) => d.baca + d.main + d.kuiz))), langkah = Math.ceil(siri.length / 7);
  return html`<div class="petunjuk">${siriNama.map(([k, t]) => html`<span><i class="${k}"></i>${t} <b>${angka(siri.reduce((n, d) => n + d[k], 0))}</b></span>`)}</div>
  <div class="carta" style="--n:${siri.length}">
    <div class="paksi" aria-hidden="true"><span>${angka(maks)}</span><span>${angka(maks / 2)}</span><span>0</span></div>
    <div class="plot">${siri.map((d, i) => {
      const jum = d.baca + d.main + d.kuiz, l = pendek(d.h);
      return html`<button class="lajur" data-petua="${l}|Baca ${d.baca}|Main ${d.main}|Kuiz ${d.kuiz}|${d.murid} murid aktif" aria-label="${l}: baca ${d.baca}, main ${d.main}, kuiz ${d.kuiz}, ${d.murid} murid aktif">
        <span class="timbun" style="height:${(jum / maks) * 100}%">${siriNama.toReversed().map(([k]) => d[k] > 0 && html`<i class="${k}" style="flex-grow:${d[k]}"></i>`)}</span>
        <em class="${(siri.length - 1 - i) % langkah ? "sorok" : ""}">${l}</em></button>`;
    })}</div></div>
  <details class="jadual"><summary>Lihat jadual</summary><div class="gulung"><table><thead><tr><th>Hari</th><th>Baca</th><th>Main</th><th>Kuiz</th><th>Murid aktif</th></tr></thead><tbody>${siri.toReversed().map((d) => html`<tr><td>${pendek(d.h)}</td><td>${d.baca}</td><td>${d.main}</td><td>${d.kuiz}</td><td>${d.murid}</td></tr>`)}</tbody></table></div></details>`;
}
// Petua terapung untuk tetikus, papan kekunci dan sentuhan
export function pasangPetua() {
  const p = document.getElementById("petua");
  const tunjuk = (e) => {
    const el = e.target.closest?.("[data-petua]");
    if (!el) return (p.hidden = true);
    const [h, ...isi] = el.dataset.petua.split("|");
    p.innerHTML = html`<b>${h}</b>${isi.map((x) => html`<span>${x}</span>`)}`;
    p.hidden = false;
    const r = el.getBoundingClientRect(), w = p.offsetWidth, a = (el.querySelector(".timbun") || el).getBoundingClientRect().top;
    p.style.left = Math.max(8, Math.min(innerWidth - w - 8, r.left + r.width / 2 - w / 2)) + "px";
    p.style.top = Math.max(8, a - p.offsetHeight - 10) + "px";
  };
  for (const e of ["pointerover", "focusin", "click"]) document.addEventListener(e, tunjuk);
  document.addEventListener("scroll", () => (p.hidden = true), { passive: true });
}
