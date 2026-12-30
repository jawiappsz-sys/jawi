// Kad game bab dan pemain bingkai penuh
import React, { useEffect, useRef, useState } from "react";
import { ArrowLeft, ChevronDown, Star } from "lucide-react";
import { gameBab, arkedNames } from "./arked";
import { useJaga } from "./jaga";
import { redup, sentuh } from "./muzik";
import { SuisMuzik, useMuzik } from "./suis";
import { PilihTahap, TAHAP } from "./tahap";
const Bintang = ({ n = 0 }) => (
  <span className="mini" role="img" aria-label={n + " daripada 3 bintang"}>
    {[1, 2, 3].map((i) => (
      <Star key={i} size={16} className={i <= n ? "on" : ""} />
    ))}
  </span>
);
// Senarai Fun Games: satu kad satu bab, terus membuka game bab itu
export function GameBab({ list, go, data }) {
  return (
    <div className="arked">
      {list.map((b) => {
        const [k, name] = gameBab(b.id);
        return (
          <button key={k} className="arkedkad" onClick={() => go(k, b.id)}>
            <img
              src={"/g/" + k + "/kulit.webp"}
              alt=""
              width="480"
              height="360"
              loading="lazy"
            />
            <small>BAB {b.id}</small>
            <h3>{b.title}</h3>
            <span>{name}</span>
            <Bintang n={data[k + b.id]?.stars} />
          </button>
        );
      })}
    </div>
  );
}
// Kad besar di halaman Main setiap bab
export function GameUtama({ id, go, data }) {
  const [k, name, desc] = gameBab(id);
  return (
    <button className="arkedkad utama" onClick={() => go(k, id)}>
      <img src={"/g/" + k + "/kulit.webp"} alt="" width="480" height="360" />
      <div>
        <small>GAME BAB {id}</small>
        <h3>{name}</h3>
        <span>{desc}</span>
        <Bintang n={data[k + id]?.stars} />
      </div>
    </button>
  );
}
export function ArkedMain({ slug, c, data, finish, back, guarded }) {
  const frame = useRef(),
    [playing, play] = useState(false),
    [ready, setReady] = useState(false),
    [tahap, setTahap] = useState(null),
    now = useRef();
  now.current = finish;
  useJaga(playing);
  // Halaman di belakang tidak boleh ditatal semasa bermain
  useEffect(() => {
    document.documentElement.classList.add("main-penuh");
    return () => document.documentElement.classList.remove("main-penuh");
  }, []);
  // Lagu game ini: mula apabila dibuka, berhenti apabila keluar
  useMuzik(slug);
  useEffect(() => {
    const hear = (e) => {
      if (
        e.origin !== location.origin ||
        e.source !== frame.current?.contentWindow
      )
        return;
      const m = e.data;
      if (m?.sumber !== "arked-jawi") return;
      if (m.jenis === "mula") {
        play(true);
        redup(false);
      }
      if (m.jenis === "tamat") {
        play(false);
        redup(true);
        const total = Math.max(0, Math.min(999, +m.jumlah || 0));
        // Tiada soalan dijawab: tiada rekod
        if (total)
          now.current(
            c.id,
            slug,
            Math.max(1, Math.min(3, Math.round(+m.bintang) || 1)),
            Math.max(0, Math.min(total, +m.betul || 0)),
            total,
          );
      }
    };
    window.addEventListener("message", hear);
    return () => window.removeEventListener("message", hear);
  }, [slug, c.id]);
  return (
    <section className="arkedmain" aria-label={arkedNames[slug]}>
      <div className="arkedbar">
        <button onClick={back} aria-label="Kembali ke Permainan">
          <ArrowLeft strokeWidth={3} />
          Kembali
        </button>
        {tahap === null ? (
          <b>
            {arkedNames[slug]}
            <small>Bab {c.id}</small>
          </b>
        ) : (
          <button
            className="tukartahap"
            aria-label={
              arkedNames[slug] + ", tahap " + TAHAP[tahap][1] + ". Tukar tahap"
            }
            onClick={() =>
              guarded(() => {
                play(false);
                setReady(false);
                setTahap(null);
              })
            }
          >
            <b>
              {arkedNames[slug]}
              <small>
                Tahap <b>{TAHAP[tahap][1]}</b>
              </small>
            </b>
            <ChevronDown size={18} strokeWidth={3} aria-hidden="true" />
          </button>
        )}
        <div className="arkedkanan">
          <Bintang n={data[slug + c.id]?.stars} />
          <SuisMuzik teks selepas={() => frame.current?.focus()} />
        </div>
      </div>
      <div className="arkedskrin">
        {tahap === null ? (
          <PilihTahap
            game={slug}
            nama={"Bab " + c.id + " · " + c.title}
            pilih={setTahap}
          />
        ) : (
          <>
            {!ready && <p role="status">Memuatkan permainan…</p>}
            <iframe
              ref={frame}
              src={"/g/" + slug + "/?bab=" + c.id + "&aras=" + TAHAP[tahap][0]}
              title={arkedNames[slug]}
              allow="fullscreen; autoplay; gyroscope; accelerometer"
              onLoad={() => {
                setReady(true);
                // Sentuhan pertama dalam game juga membuka bunyi pada iPhone
                const w = frame.current?.contentWindow;
                ["pointerdown", "pointerup", "keydown"].forEach((n) =>
                  w?.addEventListener(n, sentuh, true),
                );
                frame.current?.focus();
              }}
            />
          </>
        )}
      </div>
    </section>
  );
}
