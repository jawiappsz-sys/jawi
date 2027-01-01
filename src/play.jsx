import React, { useEffect, useRef, useState } from "react";
import { art, pickArt } from "./illustrations";
import { confetti, Speak } from "./effects";
import { book } from "./progress";
import { useJaga } from "./jaga";
import { PilihTahap, TAHAP } from "./tahap";
import { berbunyi, redup } from "./muzik";
import { huruf, naikHuruf } from "./huruf";
import {
  ArrowRight,
  Check,
  RotateCcw,
  Star,
  Undo2,
  Eraser,
  Lightbulb,
  Sparkles,
  X,
} from "lucide-react";
let ctx;
export function tone(ok = true) {
  if (localStorage.mute === "1" || !window.AudioContext) return;
  ctx ||= new AudioContext();
  ctx.resume();
  (ok ? [523, 659, 784] : [330, 247]).forEach((f, i) => {
    const osc = ctx.createOscillator(),
      gain = ctx.createGain(),
      t = ctx.currentTime + i * 0.09;
    osc.frequency.value = f;
    osc.connect(gain);
    gain.connect(ctx.destination);
    gain.gain.setValueAtTime(berbunyi() ? 0.12 : 0.055, t); // jelas walaupun ada muzik
    gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.3);
    osc.start(t);
    osc.stop(t + 0.31);
  });
}
export function mix(list) {
  let a = [...list];
  for (let i = a.length - 1; i > 0; i--) {
    let j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}
// Tekap dengan semakan: berapa banyak bentuk diliputi dan berapa kemas goresannya
const W = 900,
  H = 400,
  GARIS = 262; // sama dengan garisan .paper dalam style.css (65.5%)
// [bahagian bentuk yang mesti diliputi, kekemasan, tebal garisan] bagi Senang, Pertengahan, Susah
const TEKAP = [
  [0.5, 0.28, 34],
  [0.6, 0.4, 26],
  [0.78, 0.52, 26],
];
export function Trace({ word, done, tahap = 1 }) {
  const [liput, kemas, tebal] = TEKAP[tahap];
  const guide = useRef(),
    ref = useRef(),
    last = useRef(),
    ink = useRef(0);
  const [state, set] = useState(null);
  useEffect(() => {
    let live = true;
    const paint = () => {
      if (!live) return;
      const g = guide.current.getContext("2d");
      const font = (n) => "600 " + n + "px 'Noto Naskh Arabic'";
      g.clearRect(0, 0, W, H);
      g.direction = "rtl";
      g.textAlign = "center";
      g.textBaseline = "alphabetic";
      // Huruf tunggal sama saiz semuanya; perkataan dikecilkan supaya muat di atas dan di bawah garisan
      g.font = font(100);
      const box = g.measureText(word),
        size = huruf[word]
          ? 270 // lam yang dinaikkan masih muat
          : Math.min(
              250,
              (100 * W * 0.84) / box.width,
              (100 * (GARIS - 24)) / box.actualBoundingBoxAscent,
              (100 * (H - GARIS - 16)) / Math.max(1, box.actualBoundingBoxDescent),
            );
      g.font = font(size);
      g.fillStyle = "#cdb8f3";
      g.fillText(
        word,
        W / 2,
        GARIS - naikHuruf(word) * size,
      );
    };
    paint();
    document.fonts.load("600 100px 'Noto Naskh Arabic'", word).then(paint);
    return () => (live = false);
  }, [word]);
  function draw(e) {
    const c = ref.current,
      b = c.getBoundingClientRect(),
      p = [
        ((e.clientX - b.left) * W) / b.width,
        ((e.clientY - b.top) * H) / b.height,
      ],
      g = c.getContext("2d");
    if (!e.isPrimary) return;
    if (e.type === "pointerdown") {
      c.setPointerCapture(e.pointerId);
      last.current = p;
      set(null);
    } else if (!c.hasPointerCapture(e.pointerId)) return;
    g.strokeStyle = "#7131dc";
    g.lineWidth = tebal;
    g.lineCap = "round";
    g.beginPath();
    g.moveTo(...last.current);
    g.lineTo(p[0] + 0.01, p[1]);
    g.stroke();
    ink.current++;
    last.current = p;
  }
  function clear() {
    ref.current.getContext("2d").clearRect(0, 0, W, H);
    ink.current = 0;
    set(null);
  }
  function check() {
    const px = (r) => r.current.getContext("2d").getImageData(0, 0, W, H).data;
    const g = px(guide),
      d = px(ref);
    let shape = 0,
      both = 0,
      drawn = 0;
    for (let i = 3; i < g.length; i += 16) {
      const a = g[i] > 90,
        b = d[i] > 90;
      shape += a;
      drawn += b;
      both += a && b;
    }
    const cover = both / shape,
      neat = drawn ? both / drawn : 0,
      good = cover > liput && neat > kemas;
    tone(good);
    if (good) {
      confetti(26);
      done?.();
    }
    set(
      !ink.current
        ? [false, "Tulis dahulu di atas bentuk pudar."]
        : good
          ? [true, "Cantik! " + Math.round(cover * 100) + "% bentuk diikuti."]
          : cover <= liput
            ? [false, "Ada bahagian belum ditekap. Teruskan sampai habis."]
            : [false, "Goresan terkeluar. Padam dan cuba lebih perlahan."],
    );
  }
  return (
    <>
      <div className={"paper " + (state?.[0] ? "good" : "")}>
        <canvas ref={guide} width={W} height={H} aria-hidden="true" />
        <canvas
          ref={ref}
          width={W}
          height={H}
          aria-label={"Ruang menekap " + word}
          onPointerDown={draw}
          onPointerMove={draw}
        />
      </div>
      <p role="status" className={state?.[0] ? "praise" : ""}>
        {state?.[1]}
      </p>
      <button className="soft" onClick={clear}>
        <Eraser />
        Padam
      </button>{" "}
      <button className="primary" onClick={check}>
        <Sparkles />
        Semak tulisan
      </button>
    </>
  );
}
// Kuiz sama untuk semua; permainan lain bermula dengan pilihan tahap
export function Play(props) {
  const { chapter: c, mode } = props,
    [tahap, pilih] = useState(null);
  return mode !== "kuiz" && tahap === null ? (
    <section className="panel center">
      <PilihTahap
        game={mode}
        nama={"Bab " + c.id + " · " + c.title}
        pilih={pilih}
      />
    </section>
  ) : (
    <Main {...props} tahap={tahap ?? 1} />
  );
}
// Senang: separuh perkataan yang lebih pendek. Susah: separuh yang lebih panjang.
function ikutTahap(list, tahap, n) {
  if (tahap === 1 || list.length <= n) return mix(list).slice(0, n);
  const a = mix(list).sort(
    (x, y) => (x[1].length - y[1].length) * (tahap ? -1 : 1),
  );
  return mix(a.slice(0, Math.max(n, Math.ceil(a.length / 2)))).slice(0, n);
}
function Main({ chapter: c, mode, finish, go, tahap }) {
  const [round, setRound] = useState(0),
    [score, setScore] = useState(0),
    [marks, mark] = useState([]),
    [result, end] = useState(null);
  const [items] = useState(() =>
    mode === "kuiz"
      ? mix(c.quiz)
      : ikutTahap(
          c.pairs.filter(
            (p) => mode !== "susun" || /^\p{Script=Arabic}{2,}$/u.test(p[1]),
          ),
          tahap,
          mode === "padan" ? [3, 5, 7][tahap] : 5,
        ),
  );
  const n = items.length,
    [slips, slip] = useState([]),
    [begun, begin] = useState(false);
  useJaga(!result && (round > 0 || begun));
  useEffect(() => redup(!!result), [result]); // muzik perlahan di skrin keputusan
  function complete(total, max) {
    let stars = total === max ? 3 : total >= max * 0.6 ? 2 : total ? 1 : 0;
    end({ stars, total, max });
    if (stars >= 2) confetti(stars === 3 ? 70 : 40);
    finish(c.id, mode, stars, total, max);
  }
  function next(hit) {
    mark([...marks, hit]);
    if (!hit) slip([...slips, items[round]]);
    if (round + 1 === n) return complete(score + Number(hit), n);
    setScore(score + Number(hit));
    setRound(round + 1);
  }
  if (result) {
    const prize = mode === "kuiz" && result.stars === 3,
      after = book[c.id];
    return (
      <section className="panel center win">
        <div className={"trophy " + (result.stars >= 2 ? "rays" : "")}>
          <img
            src={
              prize
                ? "/ch" + c.id + ".webp"
                : result.stars >= 2
                  ? "/pose3.webp"
                  : "/pose2.webp"
            }
            alt=""
          />
        </div>
        <h1>
          {prize
            ? "Pelekat baharu!"
            : result.stars >= 2
              ? "Syabas!"
              : "Teruskan usaha!"}
        </h1>
        <div
          className="bigstars"
          aria-label={result.stars + " daripada 3 bintang"}
        >
          {[1, 2, 3].map((i) => (
            <Star key={i} className={result.stars >= i ? "on" : ""} />
          ))}
        </div>
        <p>
          {result.total} daripada {result.max}{" "}
          {mode === "padan"
            ? "pasangan ditemui pada cubaan pertama"
            : "jawapan tepat pada cubaan pertama"}
          .
        </p>
        {slips.length > 0 && (
          <details className="silap" open={mode === "kuiz"}>
            <summary>
              Semak semula {slips.length}{" "}
              {mode === "kuiz" ? "soalan" : "perkataan"}
            </summary>
            {slips.map((q, i) =>
              mode === "kuiz" ? (
                <div key={i}>
                  <b>{q.q}</b>
                  <strong dir="auto">{q.options[q.answer]}</strong>
                  <p>{q.why}</p>
                </div>
              ) : (
                <div key={i} className="kata">
                  <b>{q[0]}</b>
                  <strong dir="rtl">{q[1]}</strong>
                </div>
              ),
            )}
          </details>
        )}
        {mode !== "kuiz" ? (
          <button className="lime wide" onClick={() => go("kuiz", c.id)}>
            Jawab kuiz bab <ArrowRight />
          </button>
        ) : !prize ? (
          <button className="lime wide" onClick={() => go("kuiz", c.id, true)}>
            <RotateCcw /> Cuba kuiz sekali lagi
          </button>
        ) : after ? (
          <button className="lime wide" onClick={() => go("bab", after.id)}>
            Bab {after.id}: {after.title} <ArrowRight />
          </button>
        ) : null}
        <div className="twins">
          {mode === "kuiz" && !prize ? (
            <button className="soft" onClick={() => go("main", c.id)}>
              Main dahulu
            </button>
          ) : (
            <button className="soft" onClick={() => go(mode, c.id, true)}>
              <RotateCcw />
              Cuba lagi
            </button>
          )}
          <button className="soft" onClick={() => go("bab", c.id)}>
            Lihat bab
          </button>
        </div>
      </section>
    );
  }
  return (
    <section className="panel center main">
      <img
        className="gamePic"
        src={
          mode !== "kuiz" && mode !== "padan" && pickArt(items[round][0])
            ? art(pickArt(items[round][0]))
            : "/ch" + c.id + ".webp"
        }
        alt=""
      />
      <small>
        Bab {c.id} · {c.title}
        {mode !== "kuiz" && " · " + TAHAP[tahap][1]}
      </small>
      {mode === "padan" ? (
        <Match
          items={items}
          complete={complete}
          begin={() => begin(true)}
          slip={slip}
        />
      ) : (
        <>
          <div className="rounds" aria-hidden="true">
            {items.map((_, i) => (
              <i
                key={i}
                className={
                  i < marks.length
                    ? marks[i]
                      ? "hit"
                      : "miss"
                    : i === round
                      ? "now"
                      : ""
                }
              />
            ))}
          </div>
          <small>
            Soalan {round + 1} / {n}
          </small>
          {mode === "cari" ? (
            <Hunt
              key={round}
              item={items[round]}
              pairs={c.pairs}
              tahap={tahap}
              next={next}
            />
          ) : mode === "kuiz" ? (
            <Quiz key={round} item={items[round]} next={next} />
          ) : (
            <Build
              key={round}
              item={items[round]}
              pairs={c.pairs}
              tahap={tahap}
              next={next}
            />
          )}
        </>
      )}
    </section>
  );
}
function Quiz({ item: q, next }) {
  const [picks, pick] = useState([]),
    [order] = useState(() => mix(q.options.map((_, i) => i)));
  const last = picks.at(-1),
    right = last === q.answer,
    over = right || picks.length === 2,
    hit = right && picks.length === 1;
  return (
    <>
      <h2>{q.q}</h2>
      <div className="stack">
        {order.map((i, j) => (
          <button
            className={
              "option " +
              (over && q.answer === i ? "yes" : picks.includes(i) ? "no" : "")
            }
            disabled={over || picks.includes(i)}
            key={i}
            onClick={() => {
              pick([...picks, i]);
              tone(q.answer === i);
            }}
          >
            <strong>{"ABC"[j]}</strong>
            <span dir="auto">{q.options[i]}</span>
            {over && q.answer === i && <Check />}
            {picks.includes(i) && q.answer !== i && <X />}
          </button>
        ))}
      </div>
      {!over && picks.length === 1 && (
        <p role="status" className="cuba">
          Belum tepat. Baca soalan semula dan cuba sekali lagi.
        </p>
      )}
      {over && (
        <Feedback
          hit={hit}
          late={right && !hit}
          next={() => next(hit)}
          text={q.why}
        />
      )}
    </>
  );
}
// late: betul pada cubaan kedua
function Feedback({ hit, late, next, text }) {
  const ref = useRef();
  useEffect(() => {
    ref.current.scrollIntoView({ block: "nearest" });
    ref.current.querySelector("button").focus({ preventScroll: true });
  }, []);
  return (
    <div
      ref={ref}
      role="status"
      className={"feedback " + (hit || late ? "good" : "")}
    >
      <img src={hit || late ? "/pose1.webp" : "/pose2.webp"} alt="" />
      <b>
        {hit
          ? "Tepat sekali!"
          : late
            ? "Betul pada cubaan kedua!"
            : "Mari semak bersama."}
      </b>
      <p>{text}</p>
      <button className="primary" onClick={next}>
        Seterusnya
        <ArrowRight />
      </button>
    </div>
  );
}
function Match({ items, complete, begin, slip }) {
  const [a, pick] = useState(null), // { side: 0 Rumi | 1 Jawi, i }
    [done, set] = useState([]),
    [bad, miss] = useState([]),
    [tip, say] = useState("Pilih satu kad, kemudian cari pasangannya."),
    [order] = useState(() => mix(items.map((_, i) => i)));
  function choose(side, i) {
    if (!a || a.side === side) {
      pick({ side, i });
      say("Cari pasangan untuk " + items[i][side] + ".");
      return;
    }
    begin();
    if (a.i !== i) {
      tone(false);
      miss([...bad, a.i]);
      say("Belum tepat. Cuba kad " + (side ? "Jawi" : "Rumi") + " yang lain.");
      return;
    }
    tone();
    say("Betul! " + items[i].join(" · "));
    set([...done, i]);
    pick(null);
    if (done.length === items.length - 1) {
      const wrong = [...new Set(bad)];
      slip(wrong.map((x) => items[x]));
      complete(items.length - wrong.length, items.length);
    }
  }
  const look = (side, i) =>
    done.includes(i) ? "yes" : a?.side === side && a.i === i ? "sel" : "";
  return (
    <>
      <p aria-live="polite">{tip}</p>
      <div className="matches">
        {items.map(([r], i) => (
          <React.Fragment key={i}>
            <button
              disabled={done.includes(i)}
              aria-pressed={a?.side === 0 && a.i === i}
              className={look(0, i)}
              onClick={() => choose(0, i)}
            >
              {pickArt(r) && <img src={art(pickArt(r))} alt="" />}
              {r}
            </button>
            <button
              dir="rtl"
              disabled={done.includes(order[i])}
              aria-pressed={a?.side === 1 && a.i === order[i]}
              className={look(1, order[i])}
              onClick={() => choose(1, order[i])}
            >
              {items[order[i]][1]}
            </button>
          </React.Fragment>
        ))}
      </div>
    </>
  );
}
function Build({ item: [r, j], pairs, tahap, next }) {
  const huruf = [...j],
    [order] = useState(() => {
      // Susah: dua huruf tambahan daripada perkataan lain dalam bab
      const lain =
        tahap === 2
          ? mix(
              [...new Set(pairs.flatMap((p) => [...p[1]]))].filter(
                (x) => /[\p{L}\p{N}]/u.test(x) && !huruf.includes(x),
              ),
            ).slice(0, 2)
          : [];
      const a = mix([...huruf, ...lain]);
      return a.join("") === j ? a.reverse() : a;
    }),
    // Senang: huruf pertama sudah diletak
    mula = tahap === 0 ? [order.indexOf(huruf[0])] : [],
    [ids, put] = useState(mula),
    [hit, mark] = useState(null),
    [tries, count] = useState(0),
    [hint, show] = useState(false);
  const str = ids.map((i) => order[i]).join("");
  return (
    <>
      <h2>Susun huruf bagi “{r}”</h2>
      <p>
        {/^\p{Number}+$/u.test(j)
          ? "Ketik angka mengikut urutan dari kiri ke kanan."
          : "Ketik huruf mengikut urutan dari kanan ke kiri."}
      </p>
      <div className="answer" dir="rtl">
        {str || "…"}
      </div>
      <div className="tiles">
        {order.map((x, i) => (
          <button
            key={i}
            dir="rtl"
            disabled={
              ids.includes(i) || hit !== null || ids.length === huruf.length
            }
            onClick={() => put([...ids, i])}
          >
            {x}
          </button>
        ))}
      </div>
      {hit === null ? (
        <>
          <button
            className="soft"
            disabled={ids.length <= mula.length}
            onClick={() => put(ids.slice(0, -1))}
          >
            <Undo2 />
            Undur
          </button>{" "}
          {tahap === 1 && (
            <button className="soft" onClick={() => show(true)}>
              <Lightbulb />
              Petunjuk
            </button>
          )}
          {(hint || tries > 0) && (
            <p role="status" className="cuba">
              {tries > 0 && "Belum tepat. Cuba sekali lagi. "}
              {tahap < 2 && (
                <>
                  Mula dengan <b dir="rtl">{huruf[0]}</b>
                </>
              )}
            </p>
          )}
          <p>
            <button
              disabled={ids.length !== huruf.length}
              className="primary"
              onClick={() => {
                const ok = str === j;
                tone(ok);
                if (ok) return mark(tries ? "lewat" : true);
                if (tries) return mark(false);
                count(1);
                put(mula);
              }}
            >
              Semak jawapan
            </button>
          </p>
        </>
      ) : (
        <Feedback
          next={() => next(hit === true)}
          hit={hit === true}
          late={hit === "lewat"}
          text={
            <span>
              {r} · <b dir="rtl">{j}</b>
            </span>
          }
        />
      )}
    </>
  );
}
function Hunt({ item, pairs, tahap, next }) {
  const [choices] = useState(() => {
      // Senang: 2 pilihan lain yang paling berbeza. Susah: 5 pilihan yang paling serupa.
      const sama = (p) =>
        [...new Set(p[1])].filter((x) => item[1].includes(x)).length -
        Math.abs(p[1].length - item[1].length) / 2;
      let lain = mix(
        pairs.filter(
          (a, i) =>
            a[1] !== item[1] && pairs.findIndex((b) => b[1] === a[1]) === i,
        ),
      );
      if (tahap !== 1)
        lain.sort((a, b) => (sama(a) - sama(b)) * (tahap ? -1 : 1));
      return mix([item, ...lain.slice(0, [2, 3, 5][tahap])]);
    }),
    [wrong, miss] = useState([]),
    [won, win] = useState(false);
  function choose(pair) {
    if (pair[1] === item[1]) {
      tone();
      win(true);
    } else {
      tone(false);
      miss([...wrong, pair]);
    }
  }
  return (
    <div className="hunt">
      <h2>Cari “{item[0]}”</h2>
      <Speak text={item[0]} jawi={item[1]} />
      <p>Ketik planet dengan tulisan Jawi yang betul.</p>
      <div className="sky">
        {choices.map((pair, i) => (
          <button
            key={i}
            dir="rtl"
            className={won && pair === item ? "found" : ""}
            disabled={won || wrong.includes(pair)}
            onClick={() => choose(pair)}
          >
            {pair[1]}
          </button>
        ))}
      </div>
      {won ? (
        <Feedback
          hit={!wrong.length}
          late={!!wrong.length}
          text={
            <>
              {item[0]} · <b dir="rtl">{item[1]}</b>
            </>
          }
          next={() => next(!wrong.length)}
        />
      ) : (
        <p aria-live="polite">{wrong.length ? "Cuba planet lain!" : " "}</p>
      )}
    </div>
  );
}
