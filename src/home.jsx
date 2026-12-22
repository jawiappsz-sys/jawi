import React, { useEffect, useState } from "react";
import {
  ArrowRight,
  ChevronRight,
  Check,
  Search,
  Download,
  Flame,
  BookOpen,
  Gamepad2,
  Star,
  Compass,
  Heart,
} from "lucide-react";
import { scene, art } from "./illustrations";
import { Meter } from "./effects";
import { GameBab } from "./arked.jsx";
import { gameBab } from "./arked";
import {
  book,
  nextStep,
  chapterPercent,
  readCount,
  perfect,
  played,
  today,
} from "./progress";
export const menu = [
  ["edu", "Edu Games", "Belajar 22 bab & kuiz"],
  ["fun", "Fun Games", "22 game, satu setiap bab"],
  ["pdf", "Koleksi Bundle", "Cetak lembaran kerja"],
  ["video", "Video Jawi", "Video pengajaran"],
];
export function Home({ profile, data, go, openLesson }) {
  let c = book[(data.last?.id || 1) - 1] || book[0],
    step = nextStep(data, c);
  if (step.kind === "siap") {
    c = book.find((b) => !perfect(data, b.id)) || c;
    step = nextStep(data, c);
  }
  const start = () =>
    !data.last || step.kind === "siap"
      ? go("bab", c.id)
      : step.kind === "nota"
        ? openLesson(step.i, c.id)
        : go(step.kind, c.id);
  const done = book.filter((b) => perfect(data, b.id)).length,
    h = data.hari?.d === today() ? data.hari : {},
    streak =
      data.hari && data.hari.d >= today(Date.now() - 864e5)
        ? data.hari.streak
        : 0;
  const missions = [
    ["baca", "Baca 1 topik", BookOpen, () => go("bab", c.id)],
    ["main", "Main 1 kali", Gamepad2, () => go("main", c.id)],
    ["kuiz", "Jawab kuiz", Star, () => go("kuiz", c.id)],
  ];
  return (
    <>
      <section className="hero" style={{backgroundImage: ["/a0.webp","/a3.webp"].includes(profile.pic) ? "url(/lelaki.webp)" : undefined}}>
        <div>
          <h1>
            Jom belajar,
            <br />
            <em
              style={{
                fontSize:
                  profile.name.length > 9
                    ? ".62em"
                    : profile.name.length > 6
                      ? ".8em"
                      : undefined,
              }}
            >
              {profile.name}!
            </em>
          </h1>
          <button className="lime glowing" onClick={start}>
            {data.last ? "Sambung belajar" : "Mula belajar"}
            <ArrowRight strokeWidth={3} />
          </button>
        </div>
      </section>
      <button className="resume" onClick={start}>
        <img src={scene(c.id)} alt="" />
        <div>
          <small>
            BAB {c.id} · {data.last ? "SETERUSNYA" : "MULA DI SINI"}
          </small>
          <h3>{step.kind === "siap" ? c.title : step.label}</h3>
          <Meter
            value={chapterPercent(data, c)}
            label={"Kemajuan bab " + c.id}
          />
        </div>
        <b>
          <ArrowRight strokeWidth={3} />
        </b>
      </button>
      <div className="line heading">
        <h2>Misi hari ini</h2>
        {streak > 0 && (
          <span className="streak">
            <Flame /> {streak} hari
          </span>
        )}
      </div>
      <div className="missions">
        {missions.map(([k, label, Icon, act]) => (
          <button key={k} className={h[k] ? "done" : ""} onClick={act}>
            <span>{h[k] ? <Check strokeWidth={4} /> : <Icon />}</span>
            {label}
          </button>
        ))}
      </div>
      <div className="line heading">
        <h2>Pilih aktiviti</h2>
        <button onClick={() => go("edu")}>
          Semua bab <ChevronRight size={18} />
        </button>
      </div>
      <section className="menu">
        {menu.map(([k, name, desc], i) => (
          <button className={"card c" + i} onClick={() => go(k)} key={k}>
            <img src={"/menu" + i + ".webp"} alt="" />
            <div>
              <h3>{name}</h3>
              <span>{desc}</span>
            </div>
            <b>
              <ChevronRight strokeWidth={3} />
            </b>
          </button>
        ))}
      </section>
      <button className="progress line" onClick={() => go("hasil")}>
        <img src="/ch25.webp" alt="" />
        <div>
          <div className="line">
            Pelekat dikumpul <strong>{done} / 22</strong>
          </div>
          <Meter value={(done / 22) * 100} label="Pelekat dikumpul" />
        </div>
        <ChevronRight />
      </button>
      <div className="twins bantu">
        <button className="extra tepi" onClick={() => go("panduan")}>
          <Compass />
          <span>
            <b>Panduan</b>
            Cara guna JawiZ
          </span>
        </button>
        <button className="extra tepi" onClick={() => go("ibu")}>
          <Heart />
          <span>
            <b>Ibu bapa</b>
            Semak kemajuan
          </span>
        </button>
      </div>
    </>
  );
}
const intro = {
  edu: [scene(24), "22 bab Jawi", "Baca, main, kemudian jawab kuiz."],
  fun: [scene(20), "Main sambil belajar", "Setiap bab ada game sendiri. Pilih dan terus bermain."],
  pdf: [scene(1), "Cetak & tulis", "A4 hitam putih. Pilih satu bab atau cetak semuanya."],
  video: [
    scene(19),
    "Video pengajaran",
    "Bab tanpa video boleh dipelajari dengan nota bergerak.",
  ],
};
export function List({ p, go, data, videos }) {
  const [term, search] = useState(history.state?.term || ""),
    [filter, select] = useState(history.state?.filter || 0);
  useEffect(() => {
    history.replaceState({ ...history.state, term, filter }, "");
  }, [term, filter]);
  const list = book.filter(
    (b) =>
      (!filter || Math.min(4, Math.ceil(b.id / 6)) === filter) &&
      [b.title, b.jawi, "Bab " + b.id, p === "fun" ? gameBab(b.id)[1] : "", ...b.sections.map((x) => x.title)]
        .join(" ")
        .toLowerCase()
        .includes(term.trim().toLowerCase()),
  );
  const [pic, head, sub] = intro[p];
  return (
    <>
      <section className="cover">
        <img src={pic} alt="" />
        <div>
          <h2>{head}</h2>
          <p>{sub}</p>
        </div>
      </section>
      {p === "pdf" && (
        <div className="sheetlinks"><a className="lime wide" href="/pdf/latihan.pdf" download="JawiZ-Latihan.pdf">
          <Download />
          Cetak latihan · 22 bab
        </a><a href="/pdf/skema.pdf" download="JawiZ-Skema.pdf">Skema jawapan</a><a href="/pdf/semua.pdf" download="JawiZ.pdf">Latihan + skema</a></div>
      )}
      <label className="search">
        <Search />
        <input
          type="search"
          enterKeyHint="search"
          aria-label="Cari bab atau topik"
          placeholder="Cari bab atau topik"
          value={term}
          onChange={(e) => search(e.target.value)}
        />
      </label>
      <div className="filters" role="group" aria-label="Tapis mengikut bab">
        {["Semua", "1–6", "7–12", "13–18", "19–22"].map((x, i) => (
          <button
            key={i}
            aria-label={i ? "Bab " + x.replace("–", " hingga ") : "Semua bab"}
            aria-pressed={filter === i}
            className={filter === i ? "on" : ""}
            onClick={() => select(i)}
          >
            {x}
          </button>
        ))}
      </div>
      {p === "fun" && <GameBab list={list} go={go} data={data} />}
      <div className="stack dua">
        {p !== "fun" && list.map((b) => {
          const n = b.id,
            vid = Object.keys(videos).filter((k) =>
              k.startsWith(n + "-"),
            ).length,
            read = readCount(data, b),
            meta =
              p === "pdf"
                ? "PDF · latihan & jawapan"
                : p === "video"
                  ? vid
                    ? vid + " video"
                    : "Nota bergerak"
                  : read
                      ? read + "/" + b.sections.length + " topik"
                      : b.sections.length + " topik";
          const content = (
            <>
              <img
                className={p === "edu" ? "chapterthumb" : "chapterpic"}
                src={p === "edu" ? scene(n) : p === "pdf" && n>=12 && n<=21 ? art([65,69,75,77,82,85,90,97,93,95][n-12]) : "/ch" + n + ".webp"}
                alt=""
                loading="lazy"
              />
              <div>
                <small>
                  BAB {n} · {meta}
                </small>
                <h3>{b.title}</h3>
                <span dir="rtl">{b.jawi}</span>
                {p === "edu" && chapterPercent(data, b) > 0 && (
                  <Meter
                    value={chapterPercent(data, b)}
                    label={"Kemajuan bab " + n}
                  />
                )}
              </div>
              {p === "pdf" ? (
                <Download />
              ) : p === "edu" && perfect(data, n) ? (
                <span className="tick" aria-label="Pelekat diperoleh">
                  <Check strokeWidth={4} />
                </span>
              ) : (
                <ChevronRight />
              )}
            </>
          );
          return p === "pdf" ? (
            <a
              key={n}
              className="row"
              href={"/pdf/" + n + ".pdf"}
              target="_blank"
              rel="noreferrer"
            >
              {content}
            </a>
          ) : (
            <button
              key={n}
              className="row"
              onClick={() =>
                go({ edu: "bab", fun: "main", video: "tonton" }[p], n)
              }
            >
              {content}
            </button>
          );
        })}
      </div>
      {!list.length && (
        <section className="panel center">
          <img src="/pose2.webp" width="130" alt="" />
          <p>Tiada bab ditemui. Cuba perkataan lain.</p>
          <button
            className="primary"
            onClick={() => {
              search("");
              select(0);
            }}
          >
            Tunjuk semua bab
          </button>
        </section>
      )}
    </>
  );
}
