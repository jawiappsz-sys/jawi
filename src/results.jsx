import React from "react";
import { RefreshCcw, Star, BookOpen, Trophy, Lock, ChevronRight } from "lucide-react";
import { scene } from "./illustrations";
import { arkedNames } from "./arked";
import {
  book,
  gamesOf,
  starsOf,
  perfect,
  readCount,
  totalTopics,
  weakOf,
} from "./progress";
const ranks = [
  [0, "Kadet Jawi"],
  [10, "Penjelajah Jawi"],
  [40, "Juruterbang Jawi"],
  [100, "Kapten Jawi"],
  [180, "Wira Galaksi Jawi"],
];
export const modeNames = {
  kuiz: "Kuiz Jawi",
  padan: "Padan Bintang",
  susun: "Susun Huruf",
  cari: "Cari Planet",
  ...arkedNames,
};
export function Results({ go, data }) {
  const games = gamesOf(data).filter((g) => book[g.id - 1] && modeNames[g.mode]),
    stars = starsOf(data),
    rank = ranks.findLast(([n]) => stars >= n),
    up = ranks.find(([n]) => n > stars),
    topics = book.reduce((n, b) => n + readCount(data, b), 0),
    weak = weakOf(data),
    earned = book.filter((b) => perfect(data, b.id)).length;
  return (
    <>
      <section className="cover tall">
        <img src={scene(23)} alt="" />
        <div>
          <small>PANGKAT SAYA</small>
          <h2>{rank[1]}</h2>
          <p>
            {up
              ? up[0] - stars + " bintang lagi untuk " + up[1]
              : "Pangkat tertinggi dicapai!"}
          </p>
        </div>
      </section>
      <div className="stats">
        <div>
          <Star />
          <b>{stars}</b>bintang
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
          <Trophy />
          <b>
            {earned}
            <small>/22</small>
          </b>
          pelekat
        </div>
      </div>
      {weak.length > 0 && (
        <>
          <h2>Cuba sekali lagi</h2>
          <div className="stack">
            {weak.map((b) => (
              <button className="row" key={b.id} onClick={() => go("bab", b.id)}>
                <img className="actpic" src={"/ch" + b.id + ".webp"} alt="" />
                <div>
                  <small>BAB {b.id}</small>
                  <h3>{b.title}</h3>
                  Kuiz {data["kuiz" + b.id].hits}/{data["kuiz" + b.id].total}. Baca semula, kemudian cuba lagi.
                </div>
                <ChevronRight />
              </button>
            ))}
          </div>
        </>
      )}
      <h2>Album pelekat</h2>
      <p>Dapatkan markah penuh dalam kuiz untuk membuka pelekat bab.</p>
      <div className="album">
        {book.map((b) => (
          <button
            key={b.id}
            aria-label={
              "Kuiz bab " +
              b.id +
              (perfect(data, b.id) ? ", pelekat diperoleh" : "")
            }
            className={perfect(data, b.id) ? "earned" : ""}
            onClick={() => go("kuiz", b.id)}
          >
            <img src={"/ch" + b.id + ".webp"} alt="" loading="lazy" />
            {perfect(data, b.id) ? (
              "Bab " + b.id
            ) : (
              <span>
                <Lock size={12} strokeWidth={3} /> {b.id}
              </span>
            )}
          </button>
        ))}
      </div>
      <h2>Rekod permainan</h2>
      {games.length === 0 ? (
        <div className="panel center">
          <img src="/pose2.webp" width="130" alt="" />
          <p>Belum ada rekod. Main atau jawab kuiz untuk mengumpul bintang.</p>
          <button className="primary" onClick={() => go("edu")}>
            Pilih bab
          </button>
        </div>
      ) : (
        <div className="stack">
          {games
            .sort((a, b) => b.date - a.date)
            .map((g) => (
              <button
                className="row"
                key={g.mode + g.id}
                onClick={() => go(g.mode, g.id)}
              >
                <img className="actpic" src={arkedNames[g.mode] ? "/g/" + g.mode + "/kulit.webp" : "/ch" + g.id + ".webp"} alt="" loading="lazy" />
                <div>
                  <small>
                    BAB {g.id} · {modeNames[g.mode]}
                  </small>
                  <h3>{book[g.id - 1].title}</h3>
                  Markah terakhir {g.hits}/{g.total} · {g.stars} bintang ·{" "}
                  {g.tries} kali main
                </div>
                <RefreshCcw aria-label="Cuba lagi" />
              </button>
            ))}
        </div>
      )}
    </>
  );
}
