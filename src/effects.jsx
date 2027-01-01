import React, { useEffect, useRef, useSyncExternalStore } from "react";
import { X, Volume2, ArrowLeft, ArrowRight } from "lucide-react";
import { art, pickArt } from "./illustrations";
import { cakap } from "./muzik";
import { rakaman, sebutKad, senyap } from "./bunyi";
import { huruf, naikHuruf } from "./huruf";
const calm = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
const colours = ["#c3fa56", "#ffd84a", "#ff8ad4", "#7fe3ff", "#b88bff"];
// Taburan bintang ketika berjaya
export function confetti(count = 46) {
  if (calm()) return;
  const box = document.createElement("div");
  box.className = "confetti";
  document.body.append(box);
  for (let i = 0; i < count; i++) {
    const s = document.createElement("i"),
      a = Math.random() * Math.PI * 2,
      r = 110 + Math.random() * 260;
    s.style.background = colours[i % colours.length];
    if (i % 3 === 0) s.className = "star";
    box.append(s);
    s.animate(
      [
        { transform: "translate(0,0) scale(.3)", opacity: 1 },
        {
          transform: `translate(${Math.cos(a) * r}px,${Math.sin(a) * r - 90}px) rotate(${r}deg) scale(1)`,
          opacity: 1,
          offset: 0.45,
        },
        {
          transform: `translate(${Math.cos(a) * r * 1.15}px,${Math.sin(a) * r + 340}px) rotate(${r * 3}deg) scale(.8)`,
          opacity: 0,
        },
      ],
      {
        duration: 1500 + Math.random() * 900,
        easing: "cubic-bezier(.15,.7,.4,1)",
        fill: "both",
      },
    );
  }
  setTimeout(() => box.remove(), 2600);
}
// Suara: hanya muncul jika peranti mempunyai suara Melayu atau Indonesia
const synth = window.speechSynthesis;
const voice = () => {
  const all = synth?.getVoices() || [];
  return (
    all.find((v) => /^ms/i.test(v.lang)) ||
    all.find((v) => /^(id|in)[-_]/i.test(v.lang))
  );
};
const listen = (f) => {
  synth?.addEventListener?.("voiceschanged", f);
  return () => synth?.removeEventListener?.("voiceschanged", f);
};
export const useVoice = () => useSyncExternalStore(listen, () => !!voice());
let sebutan, tamat;
const habis = (u) => {
  if (u && u !== sebutan) return; // sebutan lama yang dibatalkan
  sebutan = null;
  clearTimeout(tamat);
  cakap(false);
};
export function speak(text) {
  const v = voice();
  if (!v || localStorage.mute === "1") return;
  synth.cancel();
  const u = new SpeechSynthesisUtterance(
    text.replace(/\(.*?\)/g, "").replace(/(\p{L})-(?=\p{L})/gu, "$1"),
  );
  u.voice = v;
  u.lang = v.lang;
  u.rate = 0.8;
  sebutan = u;
  u.onend = u.onerror = () => habis(u);
  clearTimeout(tamat);
  tamat = setTimeout(habis, 9000); // sesetengah pelayar tidak memberitahu apabila tamat
  cakap(true);
  synth.speak(u);
}
// Rakaman dahulu: suku kata atau perkataan, kemudian nama huruf. Suara peranti selalu tersalah sebut (ca, ga, ka), jadi pilihan terakhir sahaja
export function Speak({ text, jawi }) {
  const suara = useVoice(), ada = rakaman(text, jawi);
  return ada || suara ? (
    <button className="soft" onClick={() => (ada ? sebutKad(text, jawi) : speak(text))}>
      <Volume2 />
      Dengar
    </button>
  ) : null;
}
// Huruf tunggal dilukis pada garisan supaya jelas bahagian yang duduk di atas dan yang turun ke bawah
export const Aksara = ({ rumi, jawi, className }) =>
  huruf[jawi]?.nama === rumi ? (
    <svg className="aksara" viewBox="0 -14 180 134" role="img" aria-label={jawi} data-huruf={jawi}>
      <path d="M8 85H172" stroke="#b79be8" strokeWidth="2" strokeLinecap="round" />
      <text x="90" y={84 - naikHuruf(jawi) * 100} fontSize="100" textAnchor="middle" direction="rtl">
        {jawi}
      </text>
    </svg>
  ) : (
    <b dir="rtl" className={className}>
      {jawi}
    </b>
  );
// Kad contoh yang dibesarkan
export function Zoom({ items, index, move, close }) {
  const ref = useRef();
  const [rumi, jawi] = items[index],
    pic = pickArt(rumi);
  useEffect(() => {
    const d = ref.current;
    d.showModal();
    return () => (synth?.cancel(), senyap());
  }, []);
  useEffect(() => void sebutKad(rumi, jawi), [index]); // terus berbunyi apabila kad dibuka atau ditukar
  return (
    <dialog
      ref={ref}
      className="zoom"
      onClose={close}
      onClick={(e) => e.target === ref.current && ref.current.close()}
      aria-label={"Kad " + rumi}
    >
      <div className="zoomcard" key={index}>
        <button
          className="round shut"
          aria-label="Tutup kad"
          onClick={() => ref.current.close()}
        >
          <X />
        </button>
        {pic && <img src={art(pic)} alt="" />}
        <Aksara rumi={rumi} jawi={jawi} className={jawi.length > 16 ? "long" : ""} />
        <h2>{rumi}</h2>
        <Speak text={rumi} jawi={jawi} />
        <div className="line">
          <button
            className="round"
            aria-label="Kad contoh sebelumnya"
            disabled={!index}
            onClick={() => move(index - 1)}
          >
            <ArrowLeft />
          </button>
          <small>
            {index + 1} / {items.length}
          </small>
          <button
            className="round"
            aria-label="Kad contoh seterusnya"
            disabled={index === items.length - 1}
            onClick={() => move(index + 1)}
          >
            <ArrowRight />
          </button>
        </div>
      </div>
    </dialog>
  );
}
export const Meter = ({ value, label }) => (
  <div
    className="meter"
    role="progressbar"
    aria-label={label}
    aria-valuenow={Math.round(value)}
    aria-valuemin="0"
    aria-valuemax="100"
  >
    <i style={{ width: value + "%" }} />
  </div>
);
