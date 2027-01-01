import React, { useEffect, useState } from "react";
import {
  ArrowRight,
  ArrowLeft,
  ChevronRight,
  Star,
  Download,
  Check,
  PlayCircle,
  Eye,
  EyeOff,
  Gamepad2,
  BookOpen,
} from "lucide-react";
import { Story, Montage } from "./montaj";
import { art, pickArt, scene } from "./illustrations";
import { Trace, tone } from "./play";
import { SuisTahap, tahapAkhir } from "./tahap";
import { Aksara, Meter, Speak, Zoom, confetti } from "./effects";
import { sebutKad, senyap } from "./bunyi";
import { pesan } from "./jaga";
import { GameUtama } from "./arked.jsx";
import { gameBab } from "./arked";
import {
  nextStep,
  isRead,
  readCount,
  perfect,
  played,
  chapterPercent,
  spellable,
} from "./progress";
const Banner = ({ c }) => (
  <div className="cover">
    <img src={scene(c.id)} alt="" />
    <div>
      <small>BAB {c.id}</small>
      <h2>{c.title}</h2>
      <span dir="rtl">{c.jawi}</span>
    </div>
  </div>
);
const Stars = ({ n = 0 }) => (
  <span className="mini" aria-label={n + " daripada 3 bintang"}>
    {[1, 2, 3].map((i) => (
      <Star key={i} size={16} className={i <= n ? "on" : ""} />
    ))}
  </span>
);
export function Chapter(props) {
  const Page =
    { main: Games, tekap: Tracing, tonton: Videos, nota: Lesson }[props.p] ||
    Path;
  return <Page {...props} />;
}

// Halaman bab: satu laluan jelas Baca → Main → Kuiz → Pelekat
function Path({ c, go, openLesson, data }) {
  const id = c.id,
    step = nextStep(data, c),
    n = c.sections.length,
    count = readCount(data, c),
    current = step.kind === "nota" ? step.i : -1,
    long = n > 6;
  const [all, expand] = useState(false);
  const from = all || !long ? 0 : Math.max(0, Math.min(current, n - 4) - 1),
    shown = c.sections
      .map((l, i) => [l, i])
      .slice(all || !long ? 0 : current < 0 ? 0 : from)
      .slice(0, all || !long ? n : 5);
  const run = () =>
    step.kind === "nota"
      ? openLesson(step.i)
      : go(step.kind === "siap" ? "kuiz" : step.kind, id);
  const cta = {
    nota: count ? "Sambung topik " + (current + 1) : "Mula topik 1",
    main: "Main satu permainan",
    kuiz: "Jawab kuiz bab",
    siap: "Ulang kuiz",
  }[step.kind];
  const stage = (k, i, title, sub, Icon, done, act, extra) => (
    <button
      className={
        "stage " + (done ? "done" : step.kind === k ? "now" : "later")
      }
      onClick={act}
    >
      <span className="node">
        {done ? <Check strokeWidth={4} /> : <Icon />}
      </span>
      <div>
        <small>LANGKAH {i}</small>
        <h3>{title}</h3>
        {sub}
      </div>
      {extra || <ChevronRight />}
    </button>
  );
  return (
    <>
      <Story c={c}>
        <button className="lime wide glowing" onClick={run}>
          {cta} <ArrowRight size={20} strokeWidth={3} />
        </button>
        <div className="line small">
          <Meter value={chapterPercent(data, c)} label="Kemajuan bab" />
          <strong>{chapterPercent(data, c)}%</strong>
        </div>
      </Story>
      <h2>Laluan bab ini</h2>
      <section className="path">
        <div
          className={
            "stage " +
            (count === n ? "done" : step.kind === "nota" ? "now" : "later")
          }
        >
          <span className="node">
            {count === n ? <Check strokeWidth={4} /> : <BookOpen />}
          </span>
          <div>
            <small>LANGKAH 1</small>
            <h3>Baca topik</h3>
            {count} daripada {n} selesai
          </div>
        </div>
        <div className="topics">
          {shown.map(([l, i]) => (
            <button
              key={i}
              className={
                "topic " +
                (i === current ? "now" : isRead(data, id, i) ? "done" : "")
              }
              onClick={() => openLesson(i)}
            >
              <span className="num">
                {isRead(data, id, i) ? <Check strokeWidth={4} /> : i + 1}
              </span>
              <div>
                {l.title}
                {i === current && <em>Seterusnya</em>}
              </div>
              <ChevronRight />
            </button>
          ))}
          {long && (
            <button className="soft" onClick={() => expand(!all)}>
              {all ? "Ringkaskan senarai" : "Lihat semua " + n + " topik"}
            </button>
          )}
        </div>
        {stage(
          "main",
          2,
          "Main",
          gameBab(id)[1] + " & lain-lain",
          Gamepad2,
          played(data, id),
          () => go("main", id),
        )}
        {stage(
          "kuiz",
          3,
          "Kuiz Jawi",
          c.quiz.length + " soalan",
          Star,
          perfect(data, id),
          () => go("kuiz", id),
          <Stars n={data["kuiz" + id]?.stars} />,
        )}
        <div className={"stage prize " + (perfect(data, id) ? "won" : "")}>
          <img src={"/ch" + id + ".webp"} alt="" />
          <div>
            <small>GANJARAN</small>
            <h3>{perfect(data, id) ? "Pelekat ini milik kamu!" : "Pelekat bab"}</h3>
            {perfect(data, id)
              ? "Lihat dalam album Hasil Saya."
              : "Dapatkan markah penuh kuiz."}
          </div>
        </div>
      </section>
      <h2>Bahan tambahan</h2>
      <div className="twins">
        <a
          className="extra"
          href={"/pdf/" + id + ".pdf"}
          target="_blank"
          rel="noreferrer"
        >
          <img src="/menu2.webp" alt="" />
          <span>
            <Download size={18} /> Lembaran kerja PDF
          </span>
        </a>
        <button className="extra" onClick={() => go("tonton", id)}>
          <img src="/menu3.webp" alt="" />
          <span>
            <PlayCircle size={18} /> Video Jawi
          </span>
        </button>
      </div>
      <a className="keylink" href={"/pdf/skema-" + id + ".pdf"} target="_blank" rel="noreferrer">
        Skema jawapan lembaran Bab {id}
      </a>
    </>
  );
}

const modes = [
  ["cari", "Cari Planet", "Ketik planet yang betul", 28],
  ["padan", "Padan Bintang", "Padankan Rumi dengan Jawi", 26],
  ["susun", "Susun Huruf", "Bina perkataan huruf demi huruf", 11],
  ["tekap", "Tekap Jawi", "Tulis dengan jari", 1],
  ["kuiz", "Kuiz Jawi", "Dapatkan pelekat bab", 24],
];
function Games({ c, go, data }) {
  return (
    <>
      <Banner c={c} />
      <p className="arahan">Siapkan satu permainan, kemudian jawab kuiz.</p>
      <GameUtama id={c.id} go={go} data={data} />
      <div className="games">
        {modes
          .filter(([k]) => k !== "susun" || spellable(c))
          .map(([k, name, desc, pic], i) => (
            <button
              key={k}
              className={"game g" + i}
              onClick={() => go(k, c.id)}
            >
              <img src={"/ch" + pic + ".webp"} alt="" />
              <h3>{name}</h3>
              <span>{desc}</span>
              {k !== "tekap" && <Stars n={data[k + c.id]?.stars} />}
            </button>
          ))}
      </div>
    </>
  );
}

function Tracing({ c, finishTrace }) {
  const pairs = c.id === 1 ? c.sections[0].examples : c.pairs,
    [selected, choose] = useState(0),
    [r, j] = pairs[selected],
    [tahap, tukar] = useState(() => Math.max(0, tahapAkhir("tekap")));
  useEffect(() => (sebutKad(r, j), senyap), [selected]);
  return (
    <section className="panel center tekap">
      <SuisTahap game="tekap" tahap={tahap} tukar={tukar} />
      {pickArt(r) && <img className="gamePic" src={art(pickArt(r))} alt="" />}
      <h2>{r}</h2>
      <Speak text={r} jawi={j} />
      <p>Ikut tulisan pudar dengan jari, dari kanan ke kiri.</p>
      <Trace key={selected + "-" + tahap} word={j} tahap={tahap} done={() => finishTrace(c.id)} />
      <div className="line pager">
        <button
          className="round"
          aria-label="Sebelumnya"
          disabled={!selected}
          onClick={() => choose(selected - 1)}
        >
          <ArrowLeft />
        </button>
        {selected + 1} / {pairs.length}
        <button
          className="round"
          aria-label="Seterusnya"
            disabled={selected === pairs.length - 1}
            onClick={() => choose(selected + 1)}
        >
          <ArrowRight />
        </button>
      </div>
    </section>
  );
}

function Videos({ c, videos, go, openLesson }) {
  return (
    <>
      <Banner c={c} />
      {!Object.keys(videos).some((k) => k.startsWith(c.id + "-")) && (
        <p className="ribbon">Video bab ini sedang disediakan. Buat masa ini, belajar dengan nota bergerak.</p>
      )}
      <div className="stack">
        {["Pengenalan bab", ...c.sections.map((l) => l.title)].map((x, i) => {
          const url = videos[c.id + "-" + i];
          const has = url?.startsWith("https://") || url?.startsWith("/video/");
          return has ? (
            <section className="panel" key={i}>
              <h3>{x}</h3>
              <video controls playsInline preload="none" src={url} poster={i ? undefined : "/poster/bab" + c.id + ".jpg"} />
            </section>
          ) : (
            <button
              className="row"
              key={i}
              onClick={() => (i ? openLesson(i - 1) : go("bab", c.id))}
            >
              <span className="num">{i || <PlayCircle />}</span>
              <div>
                {x}
                <br />
                <small>{i ? "Buka nota bergerak" : "Lihat laluan bab"}</small>
              </div>
              <ChevronRight />
            </button>
          );
        })}
      </div>
    </>
  );
}

function Lesson({ c, s, go, openLesson, data, finishTopic }) {
  const id = c.id,
    n = c.sections.length,
    lesson = c.sections[s] || c.sections[0],
    next = s + 1 < n;
  const [hidden, hide] = useState(false),
    [revealed, reveal] = useState([]),
    [more, expand] = useState(false),
    [zoom, open] = useState(null);
  const lines = lesson.text.split(/(?<=[.!?])\s+(?=[\p{Lu}“])/u);
  return (
    <>
      <div className="steps" aria-label={"Topik " + (s + 1) + " daripada " + n}>
        {c.sections.map((l, i) => (
          <button
            key={i}
            aria-label={"Topik " + (i + 1) + ": " + l.title}
            aria-current={i === s ? "step" : undefined}
            className={i === s ? "now" : isRead(data, id, i) ? "done" : ""}
            onClick={() => openLesson(i)}
          />
        ))}
      </div>
      <section className="panel lesson">
        <div className="strip">
          <img src={scene(id)} alt="" />
          <small>
            BAB {id} · TOPIK {s + 1} / {n}
          </small>
        </div>
        <h2>{lesson.title}</h2>
        <Montage key={id + "-" + s} c={c} section={s} lesson={lesson} />
        <div className="copy">
          {lines.map((x, i) => (
            <p key={i}>{x}</p>
          ))}
        </div>
        {lesson.examples.length > 0 && (
          <>
            <div className="line exhead">
              <h3>Contoh</h3>
              <button
                className="soft"
                aria-pressed={hidden}
                onClick={() => {
                  hide(!hidden);
                  reveal([]);
                }}
              >
                {hidden ? <Eye /> : <EyeOff />}
                {hidden ? "Tunjuk Rumi" : "Sembunyi Rumi"}
              </button>
            </div>
            <p className="hint">
              {hidden
                ? "Baca Jawi dahulu, kemudian ketik kad untuk menyemak."
                : "Ketik kad untuk membesarkannya."}
            </p>
            <div className="examples">
              {lesson.examples
                .slice(0, more ? undefined : 8)
                .map(([a, b], i) => (
                  <button
                    key={i}
                    className={hidden && revealed.includes(i) ? "yes" : ""}
                    onClick={() =>
                      hidden
                        ? reveal(
                            revealed.includes(i)
                              ? revealed.filter((x) => x !== i)
                              : [...revealed, i],
                          )
                        : open(i)
                    }
                  >
                    {pickArt(a) && !hidden && (
                      <img src={art(pickArt(a))} alt="" />
                    )}
                    <Aksara rumi={a} jawi={b} />
                    <span>{hidden && !revealed.includes(i) ? "?" : a}</span>
                  </button>
                ))}
            </div>
            {lesson.examples.length > 8 && (
              <button className="soft wide" onClick={() => expand(!more)}>
                {more
                  ? "Ringkaskan"
                  : "Lihat semua " + lesson.examples.length + " contoh"}
              </button>
            )}
          </>
        )}
      </section>
      <div className="pager line dock">
        <button
          disabled={!s}
          className="round"
          aria-label="Topik sebelumnya"
          onClick={() => openLesson(s - 1)}
        >
          <ArrowLeft />
        </button>
        <button
          className="lime glowing"
          onClick={() => {
            finishTopic(id, s);
            tone();
            if (next) openLesson(s + 1);
            else {
              confetti();
              pesan("Semua topik dibaca. Sekarang pilih satu permainan.");
              go("main", id);
            }
          }}
        >
          {!next && <Check strokeWidth={3} />}
          {next ? "Faham, seterusnya" : "Selesai, jom main!"}
          {next && <ArrowRight strokeWidth={3} />}
        </button>
      </div>
      {zoom != null && (
        <Zoom
          items={lesson.examples}
          index={zoom}
          move={open}
          close={() => open(null)}
        />
      )}
    </>
  );
}
