import React, { useState, useSyncExternalStore } from "react";
import { Player } from "@remotion/player";
import { useCurrentFrame, spring, interpolate } from "remotion";
import { RotateCcw, ChevronLeft, ChevronRight } from "lucide-react";
import { Write } from "./pencil";
import { art, scene, cues, pickArt } from "./illustrations";
import { tone } from "./play";
const pref = matchMedia("(prefers-reduced-motion: reduce)");
function listen(f) {
  pref.addEventListener("change", f);
  return () => pref.removeEventListener("change", f);
}
const time = (frame, start, end) =>
  interpolate(frame, [start, end], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
const bounce = (frame, delay) =>
  spring({
    frame: frame - delay,
    fps: 30,
    config: { damping: 14, stiffness: 122 },
  });
const handwriting = [
  [
    ["ا", "Alif", "Tarik satu garisan dari atas ke bawah."],
    [
      "ب",
      "Ba",
      "Bentuk badan dari kanan ke kiri, kemudian tambah titik di bawah.",
    ],
    ["ت", "Ta", "Badan seperti ba. Tambah dua titik di atas."],
  ],
  [
    ["ا", "Alif", "Berhenti apabila hujung pensel menyentuh garisan."],
    ["ب", "Ba", "Badan duduk di atas garisan. Titiknya di bawah."],
  ],
  [
    ["ر", "Ra", "Mulakan di kanan dan lengkungkan ekor ke bawah garisan."],
    ["ز", "Zai", "Lukis seperti ra, kemudian tambah satu titik di atas."],
  ],
  [
    ["ب", "Satu titik", "Ba mempunyai satu titik di bawah."],
    ["ت", "Dua titik", "Ta mempunyai dua titik di atas."],
    ["ث", "Tiga titik", "Sa mempunyai tiga titik di atas."],
  ],
  [
    ["ر", "Ra", "Huruf ra tidak bertitik."],
    ["ز", "Zai", "Titik di atas membezakan zai daripada ra."],
  ],
];
const rain = {
  5: [
    ["j", "ج"],
    ["a", "ا"],
  ],
  6: [
    ["j", "ج"],
    ["a", "×"],
    ["m", "م"],
  ],
};
function Motion({ id, writing, drop, card, still }) {
  const frame = useCurrentFrame(),
    f = still ? 88 : frame;
  if (writing) return <Write frame={f} letter={writing} />;
  const [icon, label, word] = card;
  if (drop)
    return (
      <div className="rainboard">
        <div className="rainrow">
          {rain[id].map(([a, b], i) => (
            <div key={i}>
              <strong>{a}</strong>
              <div style={{ opacity: time(f, 7, 18), color: "#8271bc" }}>↓</div>
              <b
                dir="rtl"
                style={{
                  transform:
                    "translateY(" + -76 * (1 - bounce(f, 15 + i * 6)) + "px)",
                  opacity: time(f, 15 + i * 6, 20 + i * 6),
                  color: b === "×" ? "#c93558" : "#5927bf",
                }}
              >
                {b}
              </b>
            </div>
          ))}
        </div>
        <div style={{ opacity: time(f, 43, 55) }}>←</div>
        <div style={{ transform: "scale(" + bounce(f, 48) + ")" }}>
          <strong>{id === 5 ? "ja" : "jam"}</strong>
          <b dir="rtl">{id === 5 ? "جا" : "جم"}</b>
        </div>
      </div>
    );
  const number =
    id === 20 && /^[١٢٣]$/.test(word)
      ? "٠١٢٣".indexOf(word)
      : id === 21 && word.endsWith("٢") && !["kura-kura","kupu-kupu","biri-biri"].includes(label)
        ? 2
        : 1;
  const n = word.length;
  const chars = [...word.replace(/[^\p{Script=Arabic}]/gu, "")];
  const line = !/[0-9]/.test(word) && chars.length > 0 && chars.length <= 6;
  return (
    <div
      className={
        "wordstage " + (word.length > 14 || label.length > 20 ? "phrase" : "")
      }
    >
      <div className="illustration">
        {!icon && line ? (
          <div
            className="letterblocks"
            style={{ direction: /^[٠-٩]+$/.test(word) ? "ltr" : "rtl" }}
          >
            {chars.map((x, i) => (
              <b
                dir="rtl"
                key={i}
                style={{
                  transform:
                    "perspective(500px) rotateY(" +
                    (1 - bounce(f, i * 4)) * 85 +
                    "deg)",
                  opacity: time(f, i * 4, i * 4 + 5),
                }}
              >
                {x}
              </b>
            ))}
          </div>
        ) : (
          Array.from({ length: number }, (_, i) => (
            <img
              alt=""
              src={icon ? art(icon) : "/ch" + id + ".webp"}
              key={i}
              style={{
                width: number === 1 ? 174 : number === 2 ? 115 : 90,
                transform:
                  "translateY(" +
                  ((1 - bounce(f, 2 + i * 8)) * 45 + (i % 2 ? 16 : -8)) +
                  "px)",
                opacity: time(f, i * 8, i * 8 + 7),
              }}
            />
          ))
        )}
      </div>
      <div className="spell">
        <div
          style={{
            fontSize: Math.min(39, Math.max(23, 500 / label.length)),
            opacity: time(f, 5, 13),
          }}
        >
          {label}
        </div>
        <div
          className="jbox"
          style={{
            transform:
              "perspective(700px) rotateX(" + (1 - bounce(f, 19)) * 80 + "deg)",
            opacity: time(f, 18, 25),
          }}
        >
          <span
            dir="rtl"
            style={{ fontSize: Math.min(78, Math.max(25, (id===20 && /[0-9]/.test(word) ? 480 : 620) / n)) }}
          >
            {word}
          </span>
        </div>
      </div>
    </div>
  );
}
function Demo({ id, writing, drop, card }) {
  const reduced = useSyncExternalStore(listen, () => pref.matches);
  const [replay, rerun] = useState(0);
  const still = reduced && !replay;
  return (
    <div className={"screen " + (writing ? "lined" : "")}>
      <div aria-hidden="true">
        <Player
          key={replay + "-" + still}
          component={Motion}
          compositionWidth={600}
          compositionHeight={244}
          fps={30}
          durationInFrames={90}
          autoPlay={!still}
          moveToBeginningWhenEnded={false}
          controls={false}
          clickToPlay={false}
          doubleClickToFullscreen={false}
          inputProps={{ id, writing, drop, card, still }}
          style={{ width: "100%", aspectRatio: "600/244" }}
        />
      </div>
      <button
        className="repeat"
        aria-label="Ulang gerakan"
        onClick={() => rerun(replay + 1)}
      >
        <RotateCcw size={17} />
      </button>
    </div>
  );
}
export function Montage({ c, section, lesson }) {
  const id = c.id,
    [index, set] = useState(0),
    [attempt, answer] = useState(null);
  const writing = id === 1 ? handwriting[section] : null;
  const drop = (id === 5 || id === 6) && section === 1;

  const cards = writing
    ? writing.map(([word, label, hint]) => [1, label, word, hint])
    : lesson.examples
        .slice(0, 6)
        .map(([label, word], i) => [
          id === 2 && label === "ng"
            ? 4
            : id === 2 && label === "ny"
              ? 6
              : id === 20 && ["١", "٢", "٣"].includes(word)
                ? 57
                : pickArt(label),
          label,
          word,
        ]);
  if (!cards.length) return null;
  const card = cards[index],
    game = attempt !== null;
  const change = (i) => {
    set((i + cards.length) % cards.length);
    answer(game ? "" : null);
  };
  const options = [...new Set(cards.map((a) => a[2]))].sort((a, b) =>
    a.localeCompare(b, "ms"),
  );
  const canTest =
    !drop &&
    id !== 15 &&
    id !== 2 &&
    options.length > 1 &&
    options.every((x) => x.length < 14) &&
    cards.every((x) => x[1].length < 22) &&
    new Set(cards.map((a) => a[1])).size === cards.length;
  const hit = attempt === card[2];
  return (
    <div className="workshop">
      <div className="workhead">
        <b>
          {writing
            ? "Ikut pensel"
            : drop
              ? "Ikut anak panah"
              : game
                ? "Cuba ingat"
                : "Kad bergerak"}
        </b>
        {!drop && (
          <span>
            {index + 1} / {cards.length}
          </span>
        )}
      </div>
      {game ? (
        <div className="recall">
          <p>
            Pilih tulisan Jawi untuk <strong>{card[1]}</strong>.
          </p>
          <div>
            {options.map((a) => (
              <button
                key={a}
                disabled={hit}
                className={attempt === a ? (hit ? "right" : "wrong") : ""}
                dir="rtl"
                onClick={() => {
                  answer(a);
                  tone(a === card[2]);
                }}
              >
                {a}
              </button>
            ))}
          </div>
          <p role="status">
            {attempt ? (hit ? "Betul! Syabas!" : "Cuba sekali lagi.") : ""}
          </p>
          {hit && (
            <button className="lime" onClick={() => change(index + 1)}>
              Kad seterusnya <ChevronRight />
            </button>
          )}
        </div>
      ) : (
        <>
          <Demo
            key={index}
            id={id}
            writing={writing && card[2]}
            drop={drop}
            card={card}
          />
          <div className="sr" aria-live="polite">
            {card[1]} {card[2]}
          </div>
          {writing && (
            <p className="instruction">
              <strong>{card[1]}.</strong> {card[3]}
            </p>
          )}
          {drop && (
            <p className="instruction">
              {id === 5
                ? "Padankan j dengan jim dan a dengan alif. Baca dari kanan ke kiri."
                : "Gugurkan a di tengah jam. Sambungkan jim dengan mim."}
            </p>
          )}
        </>
      )}
      {!drop && (
        <div className="workfoot">
          <button aria-label="Kad sebelumnya" onClick={() => change(index - 1)}>
            <ChevronLeft />
          </button>
          {canTest ? (
            <button className="try" onClick={() => answer(game ? null : "")}>
              {game ? "Lihat semula" : "Uji ingatan"}
            </button>
          ) : (
            <span>
              {index + 1} / {cards.length}
            </span>
          )}
          <button aria-label="Kad seterusnya" onClick={() => change(index + 1)}>
            <ChevronRight />
          </button>
        </div>
      )}
    </div>
  );
}
export function Story({ c, children }) {
  const [index, set] = useState(0);
  const items = cues[c.id - 1],
    item = items[index];
  return (
    <section className="story">
      <div className="landscape">
        <img src={scene(c.id)} alt={c.title} />
        <b>Bab {c.id}</b>
      </div>
      <div className="storybody">
        <h2>{c.title}</h2>
        <span dir="rtl">{c.jawi}</span>
        <div className="objects">
          {items.map(([n, label], i) => (
            <button
              key={i}
              aria-pressed={index === i}
              onClick={() => {
                set(i);
                tone();
              }}
            >
              {c.id === 1 ? (
                <b dir="rtl">{items[i][2]}</b>
              ) : c.id === 20 ? (
                <div className="starsCount">
                  {Array.from({ length: i + 1 }, (_, k) => (
                    <img key={k} src={art(n)} alt="" />
                  ))}
                </div>
              ) : (
                <img src={art(n)} alt="" />
              )}
              {label}
            </button>
          ))}
        </div>
        <div className="clue" aria-live="polite" key={index}>
          {c.id === 1 ? (
            <Demo writing={item[2]} card={item} id={1} />
          ) : (
            <b dir="rtl">{item[2]}</b>
          )}
          <span>{item[3]}</span>
        </div>
        {children}
      </div>
    </section>
  );
}
