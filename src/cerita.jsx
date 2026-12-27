// Cerita Jawi: galeri video cerita haiwan dan halaman tonton. Data dibuat oleh cerita.mjs.
import React from "react";
import { ArrowRight, Play } from "lucide-react";
import cerita from "./cerita.json";
export const adaCerita = (nama) => cerita.some((x) => x.nama === nama);
export const tajukCerita = (nama) => cerita.find((x) => x.nama === nama)?.tajuk;
export const jumlahCerita = cerita.length;
// Alamat penuh, sama seperti video.json: jawizteacherila.netlify.app memakai video yang sama
const alamat = (x) => "https://jawi-7zt.pages.dev/video/" + x.video;
const masa = (s) => Math.floor(s / 60) + ":" + String(s % 60).padStart(2, "0");
export function Cerita({ nama, go }) {
  const i = cerita.findIndex((x) => x.nama === nama);
  if (i < 0)
    return (
      <>
        <section className="cover">
          <img src="/poster/cerita-kepala.jpg" alt="" />
          <div>
            <h2>Jom baca bersama</h2>
            <p>{cerita.length} cerita haiwan pendek dalam Jawi dan Rumi.</p>
          </div>
        </section>
        <div className="arked rakcerita">
          {cerita.map((x) => (
            <button key={x.nama} className="arkedkad" onClick={() => go("cerita", x.nama)}>
              <span className="gambarcerita">
                <img src={"/kad-cerita/" + x.nama + ".webp"} alt="" loading="lazy" width="420" height="420" />
                <i aria-hidden="true"><Play /></i>
              </span>
              <h3>{x.tajuk}</h3>
              <span className="jawicerita" dir="rtl" lang="ms-Arab">{x.jawi}</span>
              <span>{masa(x.saat)} minit</span>
            </button>
          ))}
        </div>
      </>
    );
  const x = cerita[i],
    lagi = cerita[(i + 1) % cerita.length];
  return (
    <div className="tontoncerita">
      <section className="panel">
        <video controls playsInline preload="none" src={alamat(x)} poster={"/poster/cerita-" + x.nama + ".jpg"} aria-label={"Video cerita " + x.tajuk} />
      </section>
      <section className="panel">
        <h2>Baca semula</h2>
        <ol className="ayatcerita">
          {x.ayat.map(([jawi, rumi]) => (
            <li key={rumi}>
              <p dir="rtl" lang="ms-Arab">{jawi}</p>
              <span>{rumi}</span>
            </li>
          ))}
        </ol>
      </section>
      <button className="row seterusnya" onClick={() => go("cerita", lagi.nama)}>
        <img src={"/kad-cerita/" + lagi.nama + ".webp"} alt="" />
        <div>
          <small>CERITA SETERUSNYA</small>
          <h3>{lagi.tajuk}</h3>
          <span dir="rtl" lang="ms-Arab">{lagi.jawi}</span>
        </div>
        <ArrowRight />
      </button>
    </div>
  );
}
