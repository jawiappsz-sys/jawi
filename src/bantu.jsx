// Bantuan ringkas setiap skrin (butang ?) dan jelajah pertama di halaman utama
import React, { useEffect, useLayoutEffect, useRef, useState } from "react";
import { ArrowRight, X } from "lucide-react";
import { enabled, wajibAkaun, profilLast } from "./cloud";
export const tips = {
  edu: ["Pilih bab", "belajar", [
    "Mula dengan Bab 1. Bab boleh dibuka mengikut apa-apa urutan.",
    "Cari guna nama bab atau topik, contohnya “angka”.",
    "Bar hijau menunjukkan kemajuan. Tanda betul bermaksud pelekat sudah diperoleh.",
  ]],
  fun: ["Terus bermain", "belajar", [
    "Setiap bab mempunyai satu game yang berbeza. Ketik kad untuk terus bermain.",
    "Semua soalan dalam game menggunakan perkataan bab itu.",
    "Jika perkataannya belum biasa, baca topik bab itu dahulu.",
  ]],
  pdf: ["Cetak lembaran", "belajar", [
    "Ketik satu bab untuk membuka lembaran kerjanya dalam tab baharu. Setiap bab ada 9 atau 10 halaman.",
    "“Cetak semua” memuat turun 22 bab sekali gus. Skema jawapan ialah fail berasingan, dan skema satu bab ada di halaman bab itu.",
    "Cetak pada kertas A4. Hitam putih sudah memadai.",
  ]],
  video: ["Video Jawi", "belajar", [
    "Bab yang mempunyai video ditanda dengan bilangan video.",
    "Bab lain boleh dipelajari melalui nota bergerak.",
  ]],
  cerita: ["Cerita Jawi", "belajar", [
    "Pilih satu haiwan, kemudian ketik video untuk menonton. Video memerlukan Internet.",
    "Dengar dan ikut sebut perkataan yang berwarna merah.",
    "Selepas menonton, baca semula ayatnya di bawah video.",
  ]],
  bab: ["Laluan satu bab", "belajar", [
    "Langkah 1: baca semua topik.",
    "Langkah 2: main satu permainan.",
    "Langkah 3: jawab kuiz. Markah penuh membuka pelekat bab.",
    "Butang hijau sentiasa membawa kamu ke langkah seterusnya.",
  ]],
  nota: ["Cara membaca nota", "belajar", [
    "Lihat kad bergerak. Ketik “Uji ingatan” untuk mencuba sendiri.",
    "Dalam Bab 1, tarik pensel dengan jari untuk menulis huruf.",
    "Ketik kad contoh untuk membesarkannya.",
    "Sudah faham? Ketik butang hijau di bawah untuk topik seterusnya.",
  ]],
  main: ["Pilih permainan", "belajar", [
    "Mana-mana satu permainan sudah cukup untuk melengkapkan langkah Main.",
    "Kad besar di atas ialah game khas bab ini. Bintang terbaik disimpan sendiri.",
    "Tiga bintang untuk semua jawapan tepat pada cubaan pertama.",
  ]],
  cari: ["Cari Planet", "belajar", [
    "Baca perkataan Rumi.",
    "Ketik planet yang mempunyai tulisan Jawinya.",
    "Tersilap? Cuba planet lain. Bintang dikira daripada cubaan pertama.",
  ]],
  padan: ["Padan Bintang", "belajar", [
    "Ketik satu kad, kemudian ketik pasangannya di sebelah.",
    "Boleh mula dengan kad Rumi atau kad Jawi.",
  ]],
  susun: ["Susun Huruf", "belajar", [
    "Ketik huruf satu demi satu, mula dari kanan.",
    "“Undur” membuang huruf terakhir. “Petunjuk” memberi huruf pertama.",
    "Kamu ada dua cubaan sebelum jawapan ditunjukkan.",
  ]],
  tekap: ["Tekap Jawi", "belajar", [
    "Ikut bentuk pudar dengan jari, dari kanan ke kiri.",
    "Ketik “Semak tulisan”. Ketik “Padam” untuk mula semula.",
  ]],
  kuiz: ["Kuiz Jawi", "belajar", [
    "Pilih satu jawapan. Jika tersilap, kamu boleh cuba sekali lagi.",
    "Markah dikira daripada cubaan pertama.",
    "Semua tepat? Pelekat bab menjadi milik kamu.",
  ]],
  tonton: ["Video bab", "belajar", [
    "Ketik video untuk menonton. Video memerlukan Internet.",
    "Topik tanpa video membuka nota bergerak.",
  ]],
  hasil: ["Hasil Saya", "belajar", [
    "Bintang datang daripada permainan dan kuiz. Bintang menaikkan pangkat.",
    "Pelekat berwarna bermaksud kuiz bab itu mendapat markah penuh.",
    "Bab yang markah kuiznya di bawah 60% muncul di “Cuba sekali lagi”.",
    "Ketik pelekat yang berkunci untuk terus menjawab kuiznya.",
  ]],
  profil: ["Profil", enabled ? "akaun" : "soalan", [
    ...(profilLast() ? ["Ketik “Tambah profil” supaya kemajuan adik-beradik tidak bercampur."] : []),
    "Tukar nama, watak atau foto, kemudian ketik “Simpan profil”.",
    ...(enabled ? ["Log masuk supaya kemajuan boleh disambung pada peranti lain."] : []),
    wajibAkaun ? "Semak “Kemajuan disimpan dalam akaun” sebelum bertukar peranti." : (enabled ? "Tanpa akaun, kemajuan" : "Kemajuan") + " disimpan dalam pelayar pada peranti ini sahaja.",
  ]],
};
export function Tips({ p, go, close }) {
  const ref = useRef(),
    [title, guide, steps] = tips[p];
  useEffect(() => ref.current.showModal(), []);
  return (
    <dialog
      ref={ref}
      className="sheet tips"
      onClose={close}
      onClick={(e) => e.target === ref.current && ref.current.close()}
      aria-labelledby="tips"
    >
      <button className="round shut" aria-label="Tutup bantuan" onClick={() => ref.current.close()}>
        <X />
      </button>
      <small>CARA GUNA SKRIN INI</small>
      <h2 id="tips">{title}</h2>
      <ol className="langkah">
        {steps.map((x) => (
          <li key={x}>{x}</li>
        ))}
      </ol>
      <button className="lime wide" autoFocus onClick={() => ref.current.close()}>
        Faham
      </button>
      <button className="link" onClick={() => go("panduan", guide)}>
        Buka panduan penuh
      </button>
    </dialog>
  );
}
const stops = [
  [".hero .lime", "Mula di sini", "Butang hijau membawa kamu ke pelajaran seterusnya. Tak pasti nak buat apa? Ketik ini."],
  [".missions", "Misi hari ini", "Baca, main dan jawab kuiz. Siap satu, tandanya bertukar hijau."],
  [".menu", "Pilih aktiviti", "Nota Interaktif untuk belajar ikut bab. Fun Games untuk terus bermain. Koleksi Bundle untuk dicetak."],
  [".app > nav", "Menu utama", "Ada di setiap halaman. Tersesat? Ketik Utama. Perlu bantuan? Ketik Panduan."],
];
export function Tour({ close }) {
  const [i, set] = useState(0),
    [box, place] = useState(null),
    ref = useRef(),
    [sel, title, text] = stops[i];
  useLayoutEffect(() => {
    const el = document.querySelector(sel);
    if (!el) return close();
    const fixed = getComputedStyle(el).position === "fixed" || el.closest("header");
    if (!fixed) el.scrollIntoView({ block: "center", behavior: "instant" });
    const measure = () => {
      const r = el.getBoundingClientRect(),
        top = Math.max(6, r.top - 8),
        bottom = Math.min(innerHeight - 6, r.bottom + 8);
      place({ left: Math.max(6, r.left - 8), top, width: Math.min(innerWidth - 12, r.width + 16), height: bottom - top });
    };
    measure();
    window.addEventListener("resize", measure);
    window.addEventListener("scroll", measure);
    return () => {
      window.removeEventListener("resize", measure);
      window.removeEventListener("scroll", measure);
    };
  }, [i]);
  useEffect(() => {
    if (!ref.current?.open) ref.current?.showModal();
    ref.current?.querySelector(".lime").focus();
  }, [i, !!box]);
  if (!box) return null;
  const last = i === stops.length - 1,
    below = innerHeight - box.top - box.height > box.top;
  return (
    <dialog ref={ref} className="tur" onClose={close} aria-label="Jelajah ringkas">
      <div className="sorot" style={box} />
      <div
        className="turkad"
        style={below ? { top: box.top + box.height + 14 } : { bottom: innerHeight - box.top + 14 }}
      >
        <small>
          {i + 1} / {stops.length}
        </small>
        <h2>{title}</h2>
        <p>{text}</p>
        <div className="line">
          <button className="link" onClick={() => ref.current.close()}>
            {last ? "Tutup" : "Langkau"}
          </button>
          <button
            className="lime"
            onClick={() => {
              if (!last) return set(i + 1);
              ref.current.close();
              window.scrollTo({ top: 0 });
            }}
          >
            {last ? "Jom mula!" : "Seterusnya"} <ArrowRight size={19} />
          </button>
        </div>
      </div>
    </dialog>
  );
}
