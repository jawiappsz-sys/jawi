const LP = window.LP, $ = (s, e = document) => e.querySelector(s), $$ = (s, e = document) => [...e.querySelectorAll(s)];

// Harga dan pautan daripada config.js
$$("[data-app]").forEach((a) => (a.href = LP.pautanApp));
$$("[data-bab]").forEach((a) => (a.href = LP.pautanApp + "bab/" + a.dataset.bab));
if (LP.harga) { $(".harga-kosong").hidden = true; $(".harga-ada").hidden = false; $(".harga-ada b").textContent = LP.harga; $(".harga-ada span").textContent = LP.hargaNota; }
if (LP.pautanBeli) $$("[data-utama]").forEach((a) => { a.href = LP.pautanBeli; $("span", a).textContent = "Dapatkan JawiZ"; });

// Cuba baca: dua perkataan
const soalan = [
  { jawi: "ليدي", pilih: ["lada", "lidi", "laut"], betul: 1, ya: "Betul, lidi.", tak: "Belum tepat. Ini lidi.", sebab: "Dari kanan: lam, ya, dal, ya. Dua huruf ya itu berbunyi “i”.", lanjut: "Cuba yang lebih susah" },
  { jawi: "کرتس", pilih: ["keras", "karat", "kertas"], betul: 2, ya: "Betul, kertas.", tak: "Belum tepat. Ini kertas.", sebab: "Hurufnya hanya kaf, ra, ta dan sin. Tiada satu pun huruf vokal. Beginilah rasanya jadi anak yang baru belajar Jawi." },
];
let ke = 0;
const cuba = $(".cuba");
function tanya() {
  const s = soalan[ke];
  $(".cuba-ke", cuba).textContent = `Perkataan ${ke + 1} daripada 2`;
  $(".cuba-jawi", cuba).textContent = s.jawi;
  $(".cuba-hasil", cuba).textContent = "";
  $(".cuba-pilih", cuba).replaceChildren(...s.pilih.map((p, i) => {
    const b = document.createElement("button"); b.type = "button"; b.textContent = p;
    b.onclick = () => {
      $$(".cuba-pilih button", cuba).forEach((x, j) => { x.disabled = true; x.classList.toggle("betul", j === s.betul); x.classList.toggle("salah", j === i && i !== s.betul); });
      const h = $(".cuba-hasil", cuba), t = document.createElement("b"); t.textContent = i === s.betul ? s.ya : s.tak;
      h.replaceChildren(t, " " + s.sebab);
      if (s.lanjut) { const n = document.createElement("button"); n.type = "button"; n.className = "lanjut"; n.textContent = s.lanjut; n.onclick = () => { ke++; tanya(); $(".cuba-pilih button", cuba).focus({ preventScroll: true }); }; h.append(n); }
    };
    return b;
  }));
}
tanya();

// Lima langkah satu bab: skrin telefon bertukar mengikut langkah
const langkah = $$(".langkah button"), skrin = $$(".telefon img");
const tukar = (i) => { langkah.forEach((b, j) => b.setAttribute("aria-pressed", j === i)); skrin.forEach((s, j) => s.classList.toggle("ada", j === i)); };
langkah.forEach((b, i) => (b.onclick = () => tukar(i)));
tukar(0);

// Video Bab 1 dimuat hanya apabila ditekan
$(".tonton").onclick = (e) => {
  const v = document.createElement("video");
  Object.assign(v, { src: LP.pautanApp + "video/bab1-20261224.mp4", controls: true, playsInline: true, autoplay: true, poster: "img/video-bab1.webp" });
  e.currentTarget.replaceWith(v); v.focus();
};

// Empat rupa satu huruf. ـ ialah garis sambungan
const huruf = ["ب", "ج", "س", "ک", "م"], rupa = $$(".rupa b"), pilih = $(".pilih-huruf");
pilih.replaceChildren(...huruf.map((h, i) => {
  const b = document.createElement("button"); b.type = "button"; b.className = "jawi"; b.textContent = h; b.setAttribute("aria-pressed", i === 0);
  b.onclick = () => { $$("button", pilih).forEach((x) => x.setAttribute("aria-pressed", x === b)); [h, h + "ـ", "ـ" + h + "ـ", "ـ" + h].forEach((t, k) => (rupa[k].textContent = t)); };
  return b;
}));

// Rak game: butang anak panah meleret beberapa kad
const rak = $(".rak"), [kiri, kanan] = $$(".anak-panah button");
const had = () => { kiri.disabled = rak.scrollLeft < 8; kanan.disabled = rak.scrollLeft + rak.clientWidth > rak.scrollWidth - 8; };
const leret = (n) => rak.scrollBy({ left: n * rak.clientWidth * 0.75, behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
kiri.onclick = () => leret(-1); kanan.onclick = () => leret(1); rak.addEventListener("scroll", had, { passive: true }); addEventListener("resize", had); had();

// Peringkat bab
const tab = $$("[role=tab]");
const bukaTab = (i) => tab.forEach((t, k) => { t.setAttribute("aria-selected", k === i); t.tabIndex = k === i ? 0 : -1; $("#k" + k).hidden = k !== i; });
tab.forEach((t, i) => {
  t.onclick = () => bukaTab(i);
  t.onkeydown = (e) => { const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (d) { const n = (i + d + tab.length) % tab.length; bukaTab(n); tab[n].focus(); } };
});

// Butang melekat di telefon: muncul selepas hook, hilang di bahagian harga dan penutup
const lekat = $(".lekat");
if ("IntersectionObserver" in window) {
  const nampak = new Set(), io = new IntersectionObserver((r) => { r.forEach((x) => (x.isIntersecting ? nampak.add(x.target) : nampak.delete(x.target))); lekat.hidden = nampak.size > 0; });
  [$(".hero"), $(".kad-harga"), $(".tutup"), $("footer")].forEach((e) => io.observe(e));
}

// Gerak masuk: satu arah, ke atas, sekali sahaja
if (matchMedia("(prefers-reduced-motion: no-preference)").matches && "IntersectionObserver" in window) {
  const io = new IntersectionObserver((r) => r.forEach((x) => { if (x.isIntersecting) { x.target.classList.add("masuk"); io.unobserve(x.target); } }), { rootMargin: "0px 0px -8% 0px" });
  $$(".gerak").forEach((e) => { if (e.getBoundingClientRect().top > innerHeight) { e.classList.add("tunggu"); io.observe(e); } });
}
