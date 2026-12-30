// Papan menulis Bab 1: tunjuk cara setiap huruf, kemudian murid menarik pensel sendiri dengan jari, pensel digital atau tetikus.
import React, { useEffect, useReducer, useRef, useState } from "react";
import { Check, ChevronLeft, ChevronRight, Volume2 } from "lucide-react";
import { huruf, laluan, GARISAN } from "./huruf";
import { Pencil } from "./pencil";
import { sebutHuruf } from "./bunyi";
import { tone, mix } from "./play";
const KOTAK = "130 -14 340 250", // bahagian buku yang dipaparkan
  LAJU = 185, // unit sesaat semasa tunjuk cara
  JAUH = 38; // jarak sentuhan yang masih dikira mengikut huruf
const jarak = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
const sudah = new Set(); // huruf yang sudah ditulis dalam sesi ini
const tenang = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
// Jadual masa tunjuk cara: tulis setiap goresan, angkat pensel, kemudian letak titik
function jadual(h) {
  const a = [];
  let t = 400, p;
  const angkat = (ke) => p && (a.push({ j: "angkat", dari: t, hingga: (t += 340), a: p, b: ke }), 0);
  h.goresan.forEach((g, i) => {
    angkat(g[0]);
    a.push({ j: "tulis", dari: t, hingga: (t += ((g.length * 2) / LAJU) * 1000), i });
    p = g.at(-1);
  });
  h.titik.forEach((q, i) => {
    angkat(q);
    a.push({ j: "titik", dari: t, hingga: (t += 170), i });
    p = q;
  });
  return [a, t + 650];
}
function Papan({ h, siap }) {
  const svg = useRef(),
    [, lukis] = useReducer((n) => n + 1, 0),
    // g: goresan semasa, k: sampel terakhir yang sudah ditulis, t: titik yang sudah diletak
    s = useRef(null);
  s.current ||= { mod: tenang() ? "cuba" : "tunggu", g: 0, k: 0, t: h.titik.map(() => false), petua: "", kali: 0 };
  const q = s.current,
    badan = h.goresan.length,
    set = (x) => {
      Object.assign(q, x);
      lukis();
    };
  const semula = (mod) => set({ mod, g: 0, k: 0, t: h.titik.map(() => false), petua: "", tarik: null, hujung: null, kali: q.kali + 1 });
  // Kedudukan hujung pensel
  const hujung = () =>
    q.hujung || (q.g < badan ? h.goresan[q.g][q.k] : h.titik[q.t.indexOf(false)] || h.goresan.at(-1).at(-1));
  // Tunjuk cara bermula apabila papan kelihatan pada skrin
  useEffect(() => {
    if (q.mod !== "tunggu") return;
    const io = new IntersectionObserver(([e]) => e.isIntersecting && (io.disconnect(), q.mod === "tunggu" && semula("tunjuk")), { threshold: 0.6 });
    io.observe(svg.current);
    return () => io.disconnect();
  }, []);
  useEffect(() => {
    if (q.mod !== "tunjuk") return;
    const [a, tamat] = jadual(h), mula = performance.now();
    let id;
    const gerak = (kini) => {
      if (q.mod !== "tunjuk") return;
      const ms = kini - mula;
      if (ms >= tamat) return semula("cuba");
      let g = 0, k = 0, u = h.goresan[0][0];
      const t = h.titik.map(() => false);
      for (const x of a) {
        const r = Math.max(0, Math.min(1, (ms - x.dari) / (x.hingga - x.dari)));
        if (ms < x.dari) break;
        if (x.j === "tulis") {
          const n = h.goresan[x.i].length - 1;
          g = r === 1 ? x.i + 1 : x.i;
          k = r === 1 ? 0 : Math.round(r * n);
          u = h.goresan[x.i][Math.round(r * n)];
        } else if (x.j === "titik") {
          t[x.i] = true;
          u = h.titik[x.i];
        } else {
          const l = r * r * (3 - 2 * r);
          u = [x.a[0] + (x.b[0] - x.a[0]) * l, x.a[1] + (x.b[1] - x.a[1]) * l - Math.sin(r * Math.PI) * 16];
        }
      }
      set({ g, k, t, hujung: u });
      id = requestAnimationFrame(gerak);
    };
    id = requestAnimationFrame(gerak);
    return () => cancelAnimationFrame(id);
  }, [q.mod, q.kali]);
  const titikSkrin = (e) => {
    const m = svg.current.getScreenCTM().inverse();
    return [e.clientX * m.a + m.e, e.clientY * m.d + m.f];
  };
  // Adakah sentuhan ini memegang pensel, permulaan goresan atau tempat titik?
  const pegang = (p) => {
    if (q.mod === "siap") return null;
    const u = hujung(), mula = q.mod === "cuba" ? u : h.goresan[0][0];
    if (jarak(p, mula) < 42) return [p[0] - mula[0], p[1] - mula[1]];
    if (q.mod === "cuba" && q.g === badan && h.titik.some((z, i) => !q.t[i] && jarak(p, z) < 34)) return [0, 0];
    const v = [p[0] - u[0], p[1] - u[1]], r = Math.max(0, Math.min(1.05, (v[0] * 81 - v[1] * 109) / 18442)); // batang pensel condong ke kanan
    return jarak(v, [81 * r, -109 * r]) < 26 ? v : null;
  };
  const tamat = () => {
    set({ mod: "siap", tarik: null, hujung: null, petua: "" });
    sudah.add(h.aksara);
    tone(true);
    setTimeout(() => svg.current && sebutHuruf(h.aksara), 420);
    siap();
  };
  const letak = (z, i) => {
    q.t[i] = true;
    if (q.t.every(Boolean)) tamat();
    else set({ hujung: null, petua: "Bagus! Letak titik seterusnya." });
  };
  // Majukan dakwat ke sampel terdekat di hadapan; tidak boleh melangkau sudut tajam
  const maju = (p) => {
    const lari = [p[0] - q.tarik[0], p[1] - q.tarik[1]];
    if (q.g < badan) {
      const g = h.goresan[q.g], had = h.sudut[q.g].find((x) => x > q.k) ?? g.length - 1;
      let baik = q.k, nilai = Infinity;
      for (let i = q.k; i <= Math.min(had, q.k + 32); i++) {
        const d = Math.min(jarak(p, g[i]), jarak(lari, g[i])), v = d + (i - q.k) * 0.35;
        if (d < JAUH && v < nilai) (nilai = v), (baik = i);
      }
      q.sesat = nilai === Infinity;
      // Sudut dan hujung dikira sampai apabila sudah hampir, supaya murid tidak tersangkut
      q.k = baik >= had - (had === g.length - 1 ? 5 : 11) || (had - baik < 18 && Math.min(jarak(p, g[had]), jarak(lari, g[had])) < 15) ? had : baik;
      if (q.k < g.length - 1) return;
      q.g++;
      q.k = 0;
      if (q.g < badan) return set({ tarik: null, petua: "Bagus! Angkat pensel, kemudian mula di nombor " + (q.g + 1) + "." });
      if (!h.titik.length) return tamat();
      q.petua = "Bagus! Sekarang letak titik.";
      return;
    }
    const i = h.titik.findIndex((z, i) => !q.t[i] && Math.min(jarak(p, z), jarak(lari, z)) < 17);
    q.hujung = lari;
    if (i >= 0) letak(h.titik[i], i);
  };
  const turun = (e) => {
    if (e.button || q.mod === "siap" || q.tarik) return;
    const p = titikSkrin(e), jauh = pegang(p);
    if (q.mod !== "cuba") {
      semula("cuba");
      if (!jauh) return set({ petua: "Tarik pensel dari nombor 1." });
    }
    if (!jauh) return set({ petua: q.g < badan ? "Mula di hujung pensel, kemudian ikut huruf yang pudar." : "Ketik tempat titik yang bersinar." });
    try {
      svg.current.setPointerCapture(e.pointerId);
    } catch {}
    q.tarik = jauh;
    q.id = e.pointerId;
    q.akhir = p;
    q.petua = "";
    if (q.g === badan) {
      const i = h.titik.findIndex((z, i) => !q.t[i] && jarak(p, z) < 34);
      if (i >= 0) return letak(h.titik[i], i);
    }
    lukis();
  };
  const alih = (e) => {
    if (!q.tarik || e.pointerId !== q.id) return;
    const p = titikSkrin(e), a = q.akhir, n = Math.max(1, Math.ceil(jarak(a, p) / 7));
    // Gerakan pantas dipecahkan supaya tiada bahagian huruf tertinggal
    for (let i = 1; i <= n && q.tarik; i++) maju([a[0] + ((p[0] - a[0]) * i) / n, a[1] + ((p[1] - a[1]) * i) / n]);
    q.akhir = p;
    if (q.mod !== "cuba" || !q.tarik) return;
    if (q.sesat) q.petua = "Kembali ke hujung pensel, kemudian ikut huruf yang pudar.";
    else if (q.petua.startsWith("Kembali")) q.petua = "";
    lukis();
  };
  const lepas = (e) => e.pointerId === q.id && q.tarik && set({ tarik: null, hujung: null });
  // Halaman masih boleh ditatal di luar pensel; semasa pensel dipegang, halaman tidak bergerak
  const guna = useRef();
  guna.current = { titikSkrin, pegang };
  useEffect(() => {
    const el = svg.current,
      tahan = (e) => {
        const f = guna.current, x = e.touches[0];
        if (e.cancelable && e.touches.length === 1 && (q.tarik || (e.type === "touchstart" && f.pegang(f.titikSkrin(x))))) e.preventDefault();
      };
    el.addEventListener("touchstart", tahan, { passive: false });
    el.addEventListener("touchmove", tahan, { passive: false });
    return () => {
      el.removeEventListener("touchstart", tahan);
      el.removeEventListener("touchmove", tahan);
    };
  }, []);
  const cuba = q.mod === "cuba", u = hujung(), habis = q.mod === "siap";
  return (
    <>
      <div className="papan">
        <svg
          ref={svg}
          viewBox={KOTAK}
          role="img"
          aria-label={"Cara menulis huruf " + h.nama}
          data-huruf={h.aksara}
          data-mod={q.mod}
          onPointerDown={turun}
          onPointerMove={alih}
          onPointerUp={lepas}
          onPointerCancel={lepas}
        >
          {[68, 116, GARISAN, 212].map((y) => (
            <path key={y} d={"M-400 " + y + "H1000"} stroke={y === GARISAN ? "#906aca" : "#dfdbef"} strokeWidth={y === GARISAN ? 3 : 1.5} />
          ))}
          <path d="M150 -14V236" stroke="#ffb8b8" strokeWidth="2" />
          <g fill="none" strokeLinecap="round" strokeLinejoin="round">
            {h.d.map((d, i) => (
              <path key={i} d={d} stroke="#dccff6" strokeWidth="17" />
            ))}
            {/* anak panah kecil menunjukkan arah goresan yang belum ditulis */}
            {!habis &&
              h.goresan.map((g, i) =>
                i < q.g ? null : g.map((p, n) => {
                  if (n % 19 !== 12 || n > g.length - 4 || (i === q.g && n <= q.k)) return null;
                  const [a, b] = [g[n - 2], g[n + 2]], r = (Math.atan2(b[1] - a[1], b[0] - a[0]) * 180) / Math.PI;
                  return <path key={i + "-" + n} d="M-3 -4L2 0L-3 4" stroke="#8d64cf" strokeWidth="2.4" transform={"translate(" + p + ") rotate(" + r + ")"} />;
                }),
              )}
            {h.d.map((d, i) =>
              i < q.g ? <path key={i} d={d} stroke="#5623ad" strokeWidth="15" className="dakwat" /> : i === q.g && q.k > 0 ? <path key={i} d={laluan(h.goresan[i].slice(0, q.k + 1))} stroke="#5623ad" strokeWidth="15" /> : null,
            )}
          </g>
          {h.titik.map(([x, y], i) => (
            <g key={i} transform={"translate(" + x + " " + y + ")"} className={cuba && q.g === badan && !q.t[i] ? "sasaran" : ""}>
              <rect transform="rotate(45)" width="16" height="16" x="-8" y="-8" rx="2" fill={q.t[i] ? "#db3976" : "#f6cfde"} />
            </g>
          ))}
          {cuba &&
            h.goresan.map((g, i) => {
              if (i < q.g || (i === q.g && q.k)) return null;
              const arah = [g[5][0] - g[0][0], g[5][1] - g[0][1]], z = Math.hypot(...arah), x = g[0][0] - (arah[0] / z) * 15 - 15, y = g[0][1] - (arah[1] / z) * 8;
              return (
                <g key={i} className={i === q.g ? "mula" : ""} transform={"translate(" + x + " " + y + ")"}>
                  <circle r="11" fill={i === q.g ? "#7435d9" : "#fff"} stroke="#7435d9" strokeWidth="2" />
                  <text textAnchor="middle" y="5" fontSize="14" fontWeight="900" fill={i === q.g ? "#fff" : "#7435d9"}>
                    {i + 1}
                  </text>
                </g>
              );
            })}
          {!habis && <Pencil x={u[0]} y={u[1]} t={q.mod === "tunjuk" ? performance.now() / 33 : 0} />}
        </svg>
      </div>
      <p className="instruction" role="status">
        {habis ? (
          <strong className="hebat">
            <Check size={18} /> Syabas! Kamu sudah menulis {h.nama.toLowerCase()}.
          </strong>
        ) : q.petua ? (
          <strong>{q.petua}</strong>
        ) : (
          h.cara
        )}
      </p>
      <div className="caratulis" role="group" aria-label="Cara belajar">
        <button aria-pressed={q.mod === "tunjuk"} onClick={() => semula("tunjuk")}>
          Tunjuk cara
        </button>
        <button aria-pressed={cuba || habis} onClick={() => semula("cuba")}>
          {habis ? "Tulis lagi" : "Cuba tulis"}
        </button>
      </div>
    </>
  );
}
// Huruf dilukis pada satu garisan yang bersambung supaya kedudukannya jelas
const HurufGarisan = ({ h }) => (
  <svg viewBox="190 22 220 214" aria-hidden="true">
    <clipPath id={"bawah-" + h.bunyi}>
      <path d={"M190 " + (GARISAN + 2) + "H410V240H190Z"} />
    </clipPath>
    <path d={"M190 " + GARISAN + "H410"} stroke="#906aca" strokeWidth="4" />
    {["#4b1fa0", "#e02f75"].map((c, i) => (
      <g key={c} fill="none" stroke={c} strokeWidth="17" strokeLinecap="round" strokeLinejoin="round" clipPath={i ? "url(#bawah-" + h.bunyi + ")" : undefined}>
        {h.d.map((d, n) => (
          <path key={n} d={d} />
        ))}
      </g>
    ))}
    {h.titik.map(([x, y], i) => (
      <rect key={i} transform={"translate(" + x + " " + y + ") rotate(45)"} width="17" height="17" x="-8.5" y="-8.5" rx="2" fill="#4b1fa0" />
    ))}
  </svg>
);
const papanTajuk = {
  atas: ["Huruf di atas garisan", "Badan huruf duduk di atas garis ungu. Tiada ekor yang turun."],
  bawah: ["Huruf di bawah garisan", "Bahagian merah jambu turun melepasi garis ungu."],
};
export function Tulis({ senarai, garisan, uji }) {
  const [i, set] = useState(0),
    [buka, bukaSemua] = useState(false),
    [soal, tanya] = useState(null), // {pilihan, jawab}
    [, kira] = useReducer((n) => n + 1, 0),
    jalur = useRef(),
    kad = useRef(),
    h = huruf[senarai[i]];
  const soalan = (n) => ({ pilihan: mix([senarai[n], ...mix(senarai.filter((_, k) => k !== n)).slice(0, 3)]), jawab: "" });
  const pilih = (n) => {
    n = (n + senarai.length) % senarai.length;
    set(n);
    if (soal) tanya(soalan(n));
    else sebutHuruf(senarai[n]);
    // Papan garisan panjang pada telefon: bawa murid terus ke pensel
    if (garisan && !soal) kad.current?.scrollIntoView({ block: "start", behavior: tenang() ? "auto" : "smooth" });
  };
  useEffect(() => {
    const j = jalur.current, e = j?.querySelector("[aria-pressed=true]");
    if (!e || j.scrollWidth <= j.clientWidth) return;
    const a = j.getBoundingClientRect(), b = e.getBoundingClientRect();
    j.scrollBy({ left: b.left + b.width / 2 - a.left - a.width / 2, behavior: tenang() ? "auto" : "smooth" });
  }, [i, buka]);
  const tepat = soal?.jawab === h.aksara;
  const siapSemua = senarai.filter((x) => sudah.has(x)).length;
  return (
    <div className="workshop tulis">
      <div className="workhead">
        <b>{soal ? "Cuba ingat" : "Cara menulis huruf"}</b>
        <span>
          {i + 1} / {senarai.length}
        </span>
      </div>
      {garisan && (
        <div className="papangaris">
          <h3>{papanTajuk[garisan][0]}</h3>
          <p>{papanTajuk[garisan][1]} Ketik satu huruf untuk belajar menulisnya.</p>
          <div dir="rtl" className="barisgaris">
            {senarai.map((x, n) => (
              <button key={x} aria-pressed={n === i} aria-label={huruf[x].nama} onClick={() => pilih(n)}>
                <HurufGarisan h={huruf[x]} />
                <small dir="ltr">{huruf[x].nama}</small>
                {sudah.has(x) && <Check className="tanda" size={15} />}
              </button>
            ))}
          </div>
        </div>
      )}
      {soal ? (
        <div className="recall">
          <p>
            Pilih huruf <strong>{h.nama.toLowerCase()}</strong>.
          </p>
          <div>
            {soal.pilihan.map((a) => (
              <button
                key={a}
                disabled={tepat}
                dir="rtl"
                className={soal.jawab === a ? (tepat ? "right" : "wrong") : ""}
                onClick={() => {
                  tanya({ ...soal, jawab: a });
                  tone(a === h.aksara);
                }}
              >
                {a}
              </button>
            ))}
          </div>
          <p role="status">{soal.jawab ? (tepat ? "Betul! Syabas!" : "Cuba sekali lagi.") : ""}</p>
          {tepat && (
            <button className="lime" onClick={() => pilih(i + 1)}>
              Huruf seterusnya <ChevronRight />
            </button>
          )}
        </div>
      ) : (
        <>
          <div className="namahuruf" ref={kad}>
            <button className="round" aria-label={"Dengar sebutan " + h.nama} onClick={() => sebutHuruf(h.aksara)}>
              <Volume2 />
            </button>
            <strong>{h.nama}</strong>
            <span className={"letak " + h.garisan}>{h.garisan === "atas" ? "Atas garisan" : "Bawah garisan"}</span>
          </div>
          <Papan key={h.aksara} h={h} siap={kira} />
        </>
      )}
      <div className="workfoot">
        <button aria-label="Huruf sebelumnya" onClick={() => pilih(i - 1)}>
          <ChevronLeft />
        </button>
        {uji ? (
          <button className="try" onClick={() => tanya(soal ? null : soalan(i))}>
            {soal ? "Kembali menulis" : "Uji ingatan"}
          </button>
        ) : (
          <span>{siapSemua ? siapSemua + " huruf sudah ditulis" : senarai.length + " huruf"}</span>
        )}
        <button aria-label="Huruf seterusnya" onClick={() => pilih(i + 1)}>
          <ChevronRight />
        </button>
      </div>
      {!garisan && (
        <>
          <div dir="rtl" ref={jalur} className={"jalurhuruf" + (buka ? " semua" : "")} role="group" aria-label="Pilih huruf">
            {senarai.map((x, n) => (
              <button key={x} aria-pressed={n === i} aria-label={huruf[x].nama} onClick={() => pilih(n)}>
                {x}
                {sudah.has(x) && <Check className="tanda" size={14} />}
              </button>
            ))}
          </div>
          <button className="bukahuruf" aria-expanded={buka} onClick={() => bukaSemua(!buka)}>
            {buka ? "Tutup senarai huruf" : "Lihat semua " + senarai.length + " huruf"}
          </button>
        </>
      )}
    </div>
  );
}
