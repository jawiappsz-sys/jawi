const LP = window.LP, $ = (s, e = document) => e.querySelector(s), $$ = (s, e = document) => [...e.querySelectorAll(s)];

// Harga dan pautan daripada config.js
$$("[data-app]").forEach((a) => (a.href = LP.pautanApp));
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

// Gerak masuk: satu arah, ke atas, sekali sahaja
if (matchMedia("(prefers-reduced-motion: no-preference)").matches && "IntersectionObserver" in window) {
  const io = new IntersectionObserver((r) => r.forEach((x) => { if (x.isIntersecting) { x.target.classList.add("masuk"); io.unobserve(x.target); } }), { rootMargin: "0px 0px -8% 0px" });
  $$(".gerak").forEach((e) => { if (e.getBoundingClientRect().top > innerHeight) { e.classList.add("tunggu"); io.observe(e); } });
}
