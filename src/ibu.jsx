import React from "react";
import { ArrowRight, BookOpen, CalendarCheck, ChevronRight, Compass, Printer, RefreshCcw, Star, Trophy, Users } from "lucide-react";
import { Meter } from "./effects";
import {
  book,
  nextStep,
  chapterPercent,
  readCount,
  perfect,
  starsOf,
  totalTopics,
  today,
  weakOf,
  lastDay,
  when,
} from "./progress";
export function Ibu({ data, profile, go, openLesson }) {
  const topics = book.reduce((n, b) => n + readCount(data, b), 0),
    earned = book.filter((b) => perfect(data, b.id)).length,
    weak = weakOf(data),
    active = book.filter((b) => chapterPercent(data, b) > 0),
    streak = data.hari && data.hari.d >= today(Date.now() - 864e5) ? data.hari.streak : 0;
  let c = book[(data.last?.id || 1) - 1] || book[0];
  if (nextStep(data, c).kind === "siap") c = book.find((b) => !perfect(data, b.id)) || c;
  const step = nextStep(data, c);
  const start = () =>
    step.kind === "nota" ? openLesson(step.i, c.id) : go(step.kind === "siap" ? "bab" : step.kind, c.id);
  return (
    <>
      <section className="panel ringkas">
        <img src={profile.pic} className="avatar" alt="" />
        <div>
          <h2 className="tight">{profile.name}</h2>
          <span>{when(lastDay(data))}</span>
        </div>
        <button className="soft" onClick={() => go("panduan", "ibu-bapa")}>
          <Compass /> Panduan
        </button>
      </section>
      <div className="stats four">
        <div>
          <CalendarCheck />
          <b>{streak}</b>hari berturut-turut
        </div>
        <div>
          <BookOpen />
          <b>
            {topics}
            <small>/{totalTopics}</small>
          </b>
          topik dibaca
        </div>
        <div>
          <Star />
          <b>{starsOf(data)}</b>bintang
        </div>
        <div>
          <Trophy />
          <b>
            {earned}
            <small>/22</small>
          </b>
          pelekat
        </div>
      </div>
      <h2>Cadangan untuk sesi seterusnya</h2>
      <section className="panel cadangan">
        <small>
          BAB {c.id} · {c.title}
        </small>
        <h3>{step.kind === "siap" ? "Semua bab sudah siap" : step.label}</h3>
        <p>Buat satu langkah ini bersama anak, kemudian cetak lembaran bab untuk latihan menulis.</p>
        <div className="twins">
          <button className="lime" onClick={start}>
            Mula bersama anak <ArrowRight size={19} />
          </button>
          <a className="soft" href={"/pdf/" + c.id + ".pdf"} target="_blank" rel="noreferrer">
            <Printer /> Lembaran Bab {c.id}
          </a>
        </div>
      </section>
      <h2>Perlu diulang</h2>
      {weak.length ? (
        <div className="stack">
          {weak.map((b) => (
            <button className="row" key={b.id} onClick={() => go("bab", b.id)}>
              <img className="actpic" src={"/ch" + b.id + ".webp"} alt="" />
              <div>
                <small>
                  BAB {b.id} · KUIZ {data["kuiz" + b.id].hits}/{data["kuiz" + b.id].total}
                </small>
                <h3>{b.title}</h3>
                Baca semula topik, kemudian cuba kuiz lagi.
              </div>
              <RefreshCcw />
            </button>
          ))}
        </div>
      ) : (
        <p>
          {active.length
            ? "Tiada kuiz di bawah 60% setakat ini."
            : "Bab yang markah kuiznya di bawah 60% akan disenaraikan di sini."}
        </p>
      )}
      <h2>Kemajuan setiap bab</h2>
      {active.length ? (
        <section className="panel chapters">
          {active.map((b) => (
            <div key={b.id}>
              <img src={"/ch" + b.id + ".webp"} alt="" loading="lazy" />
              <div>
                <b>
                  {b.id}. {b.title}
                </b>
                <Meter value={chapterPercent(data, b)} label={"Kemajuan bab " + b.id} />
              </div>
              <span>
                {readCount(data, b)}/{b.sections.length} topik
                <br />
                Kuiz {data["kuiz" + b.id] ? data["kuiz" + b.id].hits + "/" + data["kuiz" + b.id].total : "–"}
              </span>
            </div>
          ))}
        </section>
      ) : (
        <p>{profile.name} belum memulakan mana-mana bab.</p>
      )}
      <div className="stack jarak">
        <button className="row" onClick={() => go("hasil")}>
          <Trophy />
          <div>
            Album pelekat
            <br />
            <small>Hasil Anak dan rekod permainan</small>
          </div>
          <ChevronRight />
        </button>
        <button className="row" onClick={() => go("guru")}>
          <Users />
          <div>
            Ruang guru
            <br />
            <small>Contoh paparan untuk satu kelas</small>
          </div>
          <ChevronRight />
        </button>
      </div>
      <p className="fine">Kemajuan disimpan dalam pelayar pada peranti ini.</p>
    </>
  );
}
