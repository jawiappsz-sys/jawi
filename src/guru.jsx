import React, { useEffect, useState } from "react";
import {
  ChevronRight,
  Plus,
  Users,
  Star,
  BookOpen,
  Trophy,
  KeyRound,
  Trash2,
  Printer,
  RefreshCcw,
} from "lucide-react";
import {
  enabled,
  login,
  loadKelas,
  buatKelas,
  tambahMurid,
  pinBaharu,
  buangMurid,
} from "./cloud";
import { Meter } from "./effects";
import {
  book,
  gamesOf,
  starsOf,
  readCount,
  perfect,
  chapterPercent,
  totalTopics,
  today,
  weakOf,
  lastDay,
  when,
} from "./progress";
// Data contoh untuk pratonton sebelum Supabase disambung
function sample() {
  const kid = (id, nama, upto, weak = [], ago = 0) => {
    const data = {};
    book.slice(0, upto).forEach((b, i) => {
      b.sections.forEach((_, j) => {
        if (i < upto - 1 || j < 2) data["baca" + b.id + "-" + j] = true;
      });
      const low = weak.includes(b.id),
        total = b.quiz.length;
      if (i < upto - 1 || low)
        data["kuiz" + b.id] = {
          id: b.id,
          mode: "kuiz",
          hits: low ? 2 : total,
          total,
          stars: low ? 1 : 3,
          tries: low ? 3 : 1,
          date: Date.now() - (ago + upto - i) * 864e5,
        };
      if (i < upto - 1)
        data["padan" + b.id] = {
          id: b.id,
          mode: "padan",
          hits: 4,
          total: 5,
          stars: 2,
          tries: 1,
          date: Date.now() - ago * 864e5,
        };
    });
    data.hari = { d: today(Date.now() - ago * 864e5), streak: 3 };
    return { id, nama, data };
  };
  return [
    {
      id: "contoh",
      nama: "3 Bestari (contoh)",
      kod: "JAWI23",
      murid: [
        kid("1", "Aina", 9),
        kid("2", "Danish", 5, [3], 1),
        kid("3", "Hana", 12, [8]),
        kid("4", "Iman", 3, [2, 3], 6),
        kid("5", "Zikri", 7, [], 2),
      ],
    },
  ];
}
export function Guru({ account, murid: who, go, leave }) {
  const demo = !enabled,
    teacher = demo || account?.jenis === "akaun";
  const [kelas, set] = useState(demo ? sample : null),
    [at, pick] = useState(0),
    [cards, print] = useState([]),
    [text, type] = useState(""),
    [busy, work] = useState(false),
    [msg, say] = useState("");
  const load = async () => {
    try {
      set(await loadKelas());
    } catch {
      say("Data kelas tidak dapat dibuka. Semak sambungan Internet.");
    }
  };
  useEffect(() => {
    if (!demo && teacher) load();
  }, [teacher]);
  async function act(f) {
    work(true);
    say("");
    try {
      await f();
      await load();
    } catch (e) {
      say(
        e.code === "23505"
          ? "Nama itu sudah ada dalam kelas ini. Tambah huruf bapa, contohnya Aina R."
          : "Tidak berjaya. Cuba lagi.",
      );
    }
    work(false);
  }
  if (!teacher)
    return (
      <section className="panel center">
        <img src="/menu2.webp" width="130" alt="" />
        <h2>Pantau kemajuan murid</h2>
        <p>
          Log masuk dengan Google untuk membina kelas, memberi PIN dan melihat
          kemajuan setiap murid.
        </p>
        {account ? (
          <p>Log keluar akaun murid dalam Profil dahulu.</p>
        ) : (
          <button
            className="lime wide"
            onClick={() =>
              login("guru").catch(() => say("Log masuk gagal. Cuba lagi."))
            }
          >
            Log masuk dengan Google
          </button>
        )}
        <p role="status">{msg}</p>
      </section>
    );
  if (!kelas)
    return (
      <section className="panel center">
        <p role="status">{msg || "Membuka kelas…"}</p>
        {msg && (
          <button className="soft" onClick={load}>
            <RefreshCcw /> Cuba lagi
          </button>
        )}
      </section>
    );
  const k = kelas[at],
    m = kelas.flatMap((x) => x.murid).find((x) => x.id === who);
  if (m) {
    const weak = weakOf(m.data);
    return (
      <>
        <section className="panel">
          <div className="line">
            <div>
              <small>{k.nama}</small>
              <h2 className="tight">{m.nama}</h2>
              {when(lastDay(m.data))}
            </div>
          </div>
          {weak.length > 0 && (
            <div className="alert">
              <b>Perlu bimbingan</b>
              {weak.map((b) => (
                <span key={b.id}>
                  Bab {b.id} · {b.title}: {m.data["kuiz" + b.id].hits}/
                  {m.data["kuiz" + b.id].total}
                </span>
              ))}
            </div>
          )}
        </section>
        <h2>Kemajuan setiap bab</h2>
        <section className="panel chapters">
          {book.map((b) => (
            <div key={b.id}>
              <img src={"/ch" + b.id + ".webp"} alt="" loading="lazy" />
              <div>
                <b>
                  {b.id}. {b.title}
                </b>
                <Meter
                  value={chapterPercent(m.data, b)}
                  label={"Bab " + b.id}
                />
              </div>
              <span>
                {readCount(m.data, b)}/{b.sections.length} topik
                <br />
                Kuiz{" "}
                {m.data["kuiz" + b.id]
                  ? m.data["kuiz" + b.id].hits +
                    "/" +
                    m.data["kuiz" + b.id].total
                  : "–"}
              </span>
            </div>
          ))}
        </section>
        {!demo && (
          <div className="twins">
            <button
              className="soft"
              disabled={busy}
              onClick={() =>
                act(async () => {
                  const pin = await pinBaharu(m.id);
                  print([{ nama: m.nama, pin, kod: k.kod }]);
                  leave();
                })
              }
            >
              <KeyRound /> PIN baharu
            </button>
            <button
              className="soft danger"
              disabled={busy}
              onClick={() =>
                confirm(
                  "Buang " +
                    m.nama +
                    " dan semua rekodnya? Tindakan ini tidak boleh dibatalkan.",
                ) &&
                act(async () => {
                  await buangMurid(m.id);
                  leave();
                })
              }
            >
              <Trash2 /> Buang murid
            </button>
          </div>
        )}
        <p role="status">{msg}</p>
      </>
    );
  }
  const week = today(Date.now() - 6 * 864e5),
    all = k?.murid || [],
    avg = (f) =>
      all.length
        ? Math.round(all.reduce((n, x) => n + f(x.data), 0) / all.length)
        : 0;
  return (
    <>
      {demo && (
        <p className="ribbon">
          Ini paparan contoh dengan nama rekaan. Kelas sebenar belum dibuka, jadi
          tambah murid dan PIN dimatikan buat masa ini.
        </p>
      )}
      {kelas.length > 1 && (
        <div className="filters">
          {kelas.map((x, i) => (
            <button
              key={x.id}
              className={i === at ? "on" : ""}
              onClick={() => pick(i)}
            >
              {x.nama}
            </button>
          ))}
        </div>
      )}
      {k && (
        <>
          <section className="panel classcard">
            <div>
              <small>KELAS</small>
              <h2 className="tight">{k.nama}</h2>
            </div>
            <div className="code">
              <small>KOD KELAS</small>
              <b>{k.kod}</b>
            </div>
          </section>
          <div className="stats four">
            <div>
              <Users />
              <b>{all.length}</b>murid
            </div>
            <div>
              <RefreshCcw />
              <b>{all.filter((x) => lastDay(x.data) >= week).length}</b>aktif 7
              hari
            </div>
            <div>
              <BookOpen />
              <b>
                {avg((d) => book.reduce((n, b) => n + readCount(d, b), 0))}
                <small>/{totalTopics}</small>
              </b>
              purata topik
            </div>
            <div>
              <Trophy />
              <b>
                {avg((d) => book.filter((b) => perfect(d, b.id)).length)}
                <small>/22</small>
              </b>
              purata pelekat
            </div>
          </div>
          {cards.length > 0 && (
            <section className="panel pins">
              <h3>Kad log masuk</h3>
              <p>Salin atau cetak sekarang. PIN tidak dipaparkan semula.</p>
              {cards.map((c) => (
                <div key={c.kod + c.nama}>
                  <b>{c.nama}</b>
                  <span>Kod {c.kod}</span>
                  <strong>PIN {c.pin}</strong>
                </div>
              ))}
              <button className="soft" onClick={() => window.print()}>
                <Printer /> Cetak kad
              </button>
            </section>
          )}
          <h2>Murid</h2>
          <div className="stack">
            {all.map((x) => {
              const pct = Math.round(
                  book.reduce((n, b) => n + chapterPercent(x.data, b), 0) / 22,
                ),
                weak = weakOf(x.data);
              return (
                <button
                  className="row"
                  key={x.id}
                  onClick={() => go("guru", x.id)}
                >
                  <span className="num">{x.nama[0].toUpperCase()}</span>
                  <div>
                    <h3>{x.nama}</h3>
                    <Meter value={pct} label={"Kemajuan " + x.nama} />
                    <small className="under">
                      {pct}% · {starsOf(x.data)} bintang ·{" "}
                      {when(lastDay(x.data))}
                    </small>
                    {weak.length > 0 && (
                      <em className="need">
                        Bimbing: Bab {weak.map((b) => b.id).join(", ")}
                      </em>
                    )}
                  </div>
                  <ChevronRight />
                </button>
              );
            })}
          </div>
          {!all.length && <p>Tambah murid pertama di bawah.</p>}
        </>
      )}
      <form
        className="panel addform"
        onSubmit={(e) => {
          e.preventDefault();
          const v = text.trim();
          if (!v || demo) return;
          act(async () => {
            if (k) {
              const pin = await tambahMurid(k.id, v);
              print([...cards, { nama: v, pin, kod: k.kod }]);
            } else await buatKelas(v);
            type("");
          });
        }}
      >
        <label>
          {k ? "Nama panggilan murid baharu" : "Nama kelas pertama"}
          <input
            className="input"
            maxLength={k ? 15 : 40}
            value={text}
            disabled={demo}
            placeholder={k ? "Contoh: Aina" : "Contoh: 3 Bestari"}
            onChange={(e) => type(e.target.value)}
          />
        </label>
        <button className="primary" disabled={demo || busy || !text.trim()}>
          <Plus />
          {k ? "Tambah murid" : "Bina kelas"}
        </button>
        {k && !demo && (
          <button
            type="button"
            className="soft"
            disabled={busy}
            onClick={() => {
              const n = prompt("Nama kelas baharu");
              if (n?.trim())
                act(async () => {
                  await buatKelas(n.trim());
                  pick(kelas.length);
                  print([]);
                });
            }}
          >
            Kelas baharu
          </button>
        )}
        <p role="status">{msg}</p>
      </form>
    </>
  );
}
