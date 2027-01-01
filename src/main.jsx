import React, { useMemo, Suspense, lazy, useState, useEffect, useRef } from "react";
import { createRoot } from "react-dom/client";
import {
  ArrowLeft,
  Volume2,
  VolumeX,
  Star,
  House,
  BookOpen,
  Trophy,
  UserRound,
  RefreshCcw,
  CircleHelp,
  Compass,
  Share2,
  ChevronRight,
} from "lucide-react";
import "@fontsource-variable/nunito/index.css";
import "@fontsource/fredoka/latin-600.css";
import "@fontsource/fredoka/latin-700.css";
import "./fon/naskh.css";
import "./style.css";
import "./montaj.css";
import { Play, tone } from "./play";
import { AksesDitutup } from "./sekat";
import { Profile, Welcome } from "./profile";
import { PilihAnak } from "./anak";
import { Home, List, menu } from "./home";
import { Results, modeNames } from "./results";
import { semakAkses, tertutup, wajibAkaun, client, currentAccount, caraLast, caraMasuk, hadir, loadCloud, saveCloud, profilSedia, profilLast } from "./cloud";
import { book, read, store, merge, diff, starsOf, gamesOf, markDay, spellable, awalan, pandang, senaraiAnak, nomborBaharu, bersih, HAD_ANAK } from "./progress";
import { url, parse, legacy } from "./rute";
import { jaga, pesan } from "./jaga";
import { arked, isArked } from "./arked";
import { ArkedMain } from "./arked.jsx";
import { Cerita, tajukCerita } from "./cerita.jsx";
import { Tips, Tour, tips } from "./bantu";
import { laguSkrin } from "./muzik";
import { SuisMuzik, useMuzik } from "./suis";
import "./glow.css"; // tema mengatasi gaya asas
import "./arked.css";
import "./cerita.css";
import "./poles.css"; // navigasi, panduan dan kemasan
import "./skrin.css"; // terakhir: penyesuaian saiz skrin
// Bahagian berat (gerakan nota, panduan) dimuat apabila diperlukan
const Chapter = lazy(() => import("./chapter").then((m) => ({ default: m.Chapter })));
const Panduan = lazy(() => import("./panduan").then((m) => ({ default: m.Panduan })));
const names = {
  home: "Utama",
  ...Object.fromEntries(menu.map(([k, v]) => [k, v])),
  ...modeNames,
  bab: "Laluan bab",
  nota: "Nota",
  main: "Permainan",
  hasil: "Hasil Saya",
  profil: "Profil",
  tonton: "Video Jawi",
  tekap: "Tekap Jawi",
  panduan: "Panduan",
  hilang: "Halaman tidak ditemui",
};
const guideNames = {
  belajar: "Cara belajar",
  ...(client && { akaun: "Akaun" }),
  pasang: "Pasang aplikasi",
  soalan: "Soalan lazim",
};
// Aktiviti: menu bawah disembunyikan pada telefon, dan butang kembali tidak membukanya semula.
const activity = ["nota", "kuiz", "cari", "padan", "susun", "tekap", ...arked.map(([k]) => k)];
const inChapter = ["bab", "main", "tonton", ...activity];
const nav = [
  ["home", "Utama", House, []],
  ["edu", "Nota Interaktif", BookOpen, inChapter],
  ["hasil", "Hasil Saya", Trophy, []],
  ["panduan", "Panduan", Compass, []],
  ["profil", "Profil", UserRound, []],
];
// Setiap skrin mempunyai satu induk.
const parent = {
  nota: "bab",
  kuiz: "bab",
  cari: "main",
  padan: "main",
  susun: "main",
  tekap: "main",
  ...Object.fromEntries(arked.map(([k]) => [k, "main"])),
  bab: "edu",
  main: "bab",
  tonton: "bab",
};
const up = (r) =>
  r.id && ["panduan", "cerita"].includes(r.p)
    ? { p: r.p }
    : { p: parent[r.p] || "home", id: ["bab", "main"].includes(parent[r.p]) ? r.id : undefined };
// Nama pendek untuk butang kembali dan jejak halaman
const label = (r) =>
  r.p === "bab" ? "Bab " + r.id : r.p === "panduan" && r.id ? guideNames[r.id] : r.p === "cerita" && r.id ? tajukCerita(r.id) : names[r.p];
// Tajuk halaman dan tab pelayar
const heading = (r) =>
  r.p === "bab"
    ? "Bab " + r.id
    : r.p === "nota"
      ? "Topik " + (r.sub + 1)
      : label(r);
const tabTitle = (r) =>
  r.p === "home"
    ? "JawiZ • Jom Belajar Jawi"
    : (r.p === "bab"
        ? "Bab " + r.id + ": " + book[r.id - 1].title
        : r.p === "nota"
          ? book[r.id - 1].sections[r.sub].title + " • Bab " + r.id
          : inChapter.includes(r.p)
            ? names[r.p] + " • Bab " + r.id
            : heading(r)) + " • JawiZ";
const samePlace = (a, b) => a.p === b.p && a.id === b.id && a.sub === b.sub;
// Baca alamat semasa. Alamat lama (#bab/3) dan alamat pendek (/bab/3) ditukar kepada alamat penuh.
function route() {
  const old = legacy(location.hash),
    r = parse(old || location.pathname);
  if (r.p !== "hilang") {
    const full = url(r.p, r.id, r.sub);
    if (old || full !== location.pathname)
      history.replaceState(history.state, "", full + location.search);
  }
  return r;
}
// Watak 0 hingga 3 disimpan bersama profil. Foto sendiri kekal pada peranti sahaja.
const watakOf = (pic) => (/^\/a([0-3])\.webp$/.test(pic || "") ? +pic[2] : undefined);
const picOf = (who, profile) => {
  const own = localStorage["pic." + who];
  if (own?.startsWith("data:")) return own;
  return profile?.watak != null ? "/a" + profile.watak + ".webp" : own || "/a1.webp";
};
// Ada sesi tersimpan atau baru kembali dari Google
const awaiting =
  /[?&]code=/.test(location.search) ||
  Object.keys(localStorage).some((k) => /^sb-.*-auth-token$/.test(k));
let promptInstall;
window.addEventListener("beforeinstallprompt", (e) => {
  e.preventDefault();
  promptInstall = e;
});
window.addEventListener("appinstalled", () => (promptInstall = null));
// Selepas versi baharu diterbitkan, bahagian lama mungkin sudah tiada: muat semula sekali.
window.addEventListener("vite:preloadError", (e) => {
  if (sessionStorage.muatSemula) return;
  sessionStorage.muatSemula = "1";
  e.preventDefault();
  location.reload();
});
function Logo() {
  return <img className="brandMark" src="/jawiz.webp" alt="JawiZ by Teacher ila" />;
}
class Selamat extends React.Component {
  state = { rosak: false };
  static getDerivedStateFromError() {
    return { rosak: true };
  }
  render() {
    if (!this.state.rosak) return this.props.children;
    return (
      <section className="panel center lost">
        <img src="/pose2.webp" width="140" alt="" />
        <h2>Halaman ini tersangkut</h2>
        <p>Kemajuan kamu masih selamat. Muat semula untuk sambung.</p>
        <button className="primary" onClick={() => location.reload()}>
          <RefreshCcw /> Muat semula
        </button>
      </section>
    );
  }
}
function Keluar({ stay, leave }) {
  const ref = useRef();
  useEffect(() => ref.current.showModal(), []);
  return (
    <dialog ref={ref} className="sheet" onCancel={stay} aria-labelledby="keluar">
      <img src="/pose2.webp" width="110" alt="" />
      <h2 id="keluar">Keluar sekarang?</h2>
      <p>Permainan ini belum habis. Jawapan pusingan ini tidak akan disimpan.</p>
      <button className="lime wide" autoFocus onClick={stay}>
        Teruskan bermain
      </button>
      <button className="soft wide" onClick={leave}>
        Ya, keluar
      </button>
    </dialog>
  );
}
function App() {
  const [at, page] = useState(route),
    [loading, load] = useState(true),
    [key, restart] = useState(0),
    [muted, mute] = useState(localStorage.mute === "1"),
    [account, auth] = useState(null),
    [semua, write] = useState(() => read("guest")),
    [profilAda, setProfilAda] = useState(profilLast),
    [pilihan, setPilihan] = useState(() => sessionStorage["jawiz.anak"] || ""),
    [videos, video] = useState({}),
    [error, warn] = useState(""),
    [ready, setReady] = useState(!client),
    [{ google, emel }, setCara] = useState(caraLast),
    [pending, wait] = useState(false),
    [update, setUpdate] = useState(false),
    [leaving, ask] = useState(null),
    [help, openHelp] = useState(false),
    [tour, setTour] = useState(false),
    [note, say] = useState(""),
    [stuck, stick] = useState(false),
    [sekat, setSekat] = useState(false);
  const { p, id: num, sub } = at,
    c = book[(inChapter.includes(p) ? num : 1) - 1] || book[0],
    s = sub || 0,
    home = p === "home",
    who = account?.id || "guest",
    adik = senaraiAnak(semua),
    // Pilihan anak hanya untuk tab ini, supaya dua tab boleh membuka dua anak
    dipilih = adik.find((x) => who + ":" + x.n === pilihan)?.n,
    anak = dipilih || 1,
    gambar = who + (anak > 1 ? ".k" + anak : ""),
    data = useMemo(() => pandang(semua, anak), [semua, anak]),
    ref = useRef(),
    loaded = useRef(0),
    buka = useRef(0),
    synced = useRef(""),
    spot = useRef(history.state?.n || 0),
    undo = useRef(false),
    title = useRef();
  ref.current = { account, who };
  const profile = {
    name: "Kawan",
    ...data.profile,
    pic: picOf(gambar, data.profile),
  };
  // Rekod masuk giliran dahulu. Giliran dikosongkan hanya selepas awan mengesahkannya.
  async function flush(a = ref.current.account) {
    if (!a) return;
    const box = "antri." + a.id,
      items = read(box);
    if (!Object.keys(items).length) return wait(false);
    try {
      await saveCloud(a, items);
      const left = diff(read(box), items);
      store(box, left);
      wait(!!Object.keys(left).length);
    } catch {
      // Kiriman lain mungkin sudah berjaya sementara yang ini gagal
      wait(!!Object.keys(read(box)).length);
    }
  }
  const save = (k, v) => simpan(awalan(anak) + k, v);
  function simpan(k, v) {
    const next = bersih({ ...read(who), [k]: v });
    write(next);
    store(who, next);
    if (account) {
      store("antri." + who, bersih({ ...read("antri." + who), [k]: v }));
      wait(true);
      flush();
    }
  }
  function pilihAnak(n, id = who) {
    sessionStorage["jawiz.anak"] = id + ":" + n;
    setPilihan(id + ":" + n);
  }
  // Rekod awan dibaca dahulu supaya dua peranti tidak memberi nombor yang sama kepada dua anak
  async function tambahAnak(v) {
    if (!navigator.onLine || !(await openAccount())) return "Perlu Internet untuk menambah profil. Cuba lagi.";
    const kini = read(who),
      n = nomborBaharu(kini);
    if (senaraiAnak(kini).length >= HAD_ANAK || n > 99) return "Had profil sudah dicapai.";
    simpan("k" + n + ".profile", { name: v.name, watak: v.watak });
    pilihAnak(n);
    pesan("Profil " + v.name + " sedia");
    go("home");
  }
  function padamAnak(n) {
    delete localStorage["pic." + who + ".k" + n];
    if (n === anak) pilihAnak(1);
    simpan("k" + n + ".profile", { hapus: Date.now() });
    pesan("Profil dipadam");
  }
  async function openAccount() {
    const a = await currentAccount();
    if (!a) return;
    loaded.current = Date.now();
    const giliran = ++buka.current;
    auth(a);
    write(read(a.id));
    setSekat(tertutup(a));
    try {
      const [cloud, akses] = await Promise.all([loadCloud(a), semakAkses(a)]),
        tutup = akses == null ? tertutup(a) : !akses;
      // Semakan lama yang lewat tiba tidak mengatasi semakan baharu
      if (giliran !== buka.current) return !tertutup(a);
      setSekat(tutup);
      if (tutup) return false;
      const guest = read("guest"),
        // profil yang ditukar di luar talian mengatasi profil awan
        waiting = Object.entries(read("antri." + a.id)).filter(([k]) => /(^|\.)profile$/.test(k) && !cloud[k]?.hapus);
      if (guest.profile) guest.profile = { watak: watakOf(localStorage["pic.guest"]), ...guest.profile };
      // Kemajuan tetamu pada peranti ini dipindahkan ke dalam akaun yang baru masuk
      const all = bersih({ ...merge(merge(guest, read(a.id)), cloud), ...Object.fromEntries(waiting) });
      store(a.id, all);
      store("antri." + a.id, diff(all, cloud));
      if (Object.keys(guest).length) {
        if (!localStorage["pic." + a.id] && localStorage["pic.guest"]?.startsWith("data:"))
          localStorage["pic." + a.id] = localStorage["pic.guest"];
        delete localStorage["pic.guest"];
        store("guest", {});
        if (gamesOf(guest).length || Object.keys(guest).some((k) => k.startsWith("baca")))
          pesan("Kemajuan pada peranti ini dipindahkan ke akaun kamu");
      }
      write(all);
      warn("");
      await flush(a);
      synced.current = a.id;
      hadir(a, read(a.id).last).catch(() => {});
      profilSedia().then(setProfilAda).catch(() => {});
      return true;
    } catch {
      warn("Rekod awan tidak dapat dibuka. Kemajuan disimpan pada peranti.");
      wait(true);
    }
  }
  useEffect(() => {
    history.scrollRestoration = "manual";
    const change = () => {
      if (undo.current) return (undo.current = false);
      const n = history.state?.n || 0,
        step = n - spot.current;
      // Butang kembali telefon semasa bermain: pulang dahulu, kemudian tanya
      if (jaga.on && step) {
        undo.current = true;
        history.go(-step);
        return ask(() => () => history.go(step));
      }
      spot.current = n;
      openHelp(false);
      setTour(false);
      page(route());
      const y = history.state?.y || 0;
      let tries = 0;
      const settle = () => {
        window.scrollTo(0, y);
        if (Math.abs(window.scrollY - y) > 2 && ++tries < 20) requestAnimationFrame(settle);
      };
      requestAnimationFrame(settle);
    };
    // Rekod awan yang gagal dibuka semasa tiada Internet dibuka semula sebaik sahaja talian kembali
    const online = () => {
      const a = ref.current.account;
      return a && synced.current !== a.id && !jaga.on ? openAccount() : flush();
    };
    // Aplikasi dibuka semula selepas lama ditinggalkan: ambil kemajuan daripada peranti lain
    const wake = () => {
      if (document.visibilityState !== "visible" || !ref.current.account || jaga.on) return;
      if (Date.now() - loaded.current > 3e5) openAccount();
    };
    document.addEventListener("visibilitychange", wake);
    const tell = (e) => say(e.detail);
    const roll = () => stick(window.scrollY > (matchMedia("(min-width:1000px)").matches ? 24 : 64));
    window.addEventListener("scroll", roll, { passive: true });
    window.addEventListener("popstate", change);
    const bunyi = () => mute(localStorage.mute === "1");
    window.addEventListener("jawiz-pesan", tell);
    window.addEventListener("jawiz-bunyi", bunyi);
    window.addEventListener("online", online);
    const fresh = () => setUpdate(true);
    window.addEventListener("jawiz-baharu", fresh);
    const timer = setTimeout(
      () => load(false),
      matchMedia("(prefers-reduced-motion: reduce)").matches ? 100 : 550,
    );
    fetch("/video.json")
      .then((r) => r.json())
      .then((v) => video((old) => ({ ...v, ...old })))
      .catch(() => {});
    if (client)
      (async () => {
        const db = await client,
          back = new URLSearchParams(location.search),
          returned = back.has("code") || back.has("error"),
          to = returned && sessionStorage.selepas;
        if (returned) delete sessionStorage.selepas;
        caraMasuk().then(setCara);
        if (returned) {
          const { data: got } = await db.auth.getSession();
          history.replaceState(history.state, "", location.pathname);
          if (!got.session) pesan("Log masuk tidak selesai. Cuba sekali lagi.");
        }
        await openAccount();
        if (returned && to) {
          const r = parse(to);
          if (r.p !== "hilang") go(r.p, r.id, false, r.sub);
        }
        setReady(true);
        // Sesi tamat atau log keluar pada tab lain
        db.auth.onAuthStateChange((e) => {
          if (e === "SIGNED_OUT" && ref.current.account) location.replace("/");
        });
        const { data: rows } = await db.from("jawiz_video").select("*");
        if (rows)
          video((old) => ({
            ...old,
            ...Object.fromEntries(
              rows.map((r) => [r.bab + "-" + r.subbab, r.url]),
            ),
          }));
      })().catch(() => {
        warn("Akaun tidak dapat disambungkan.");
        setReady(true);
      });
    return () => {
      clearTimeout(timer);
      window.removeEventListener("scroll", roll);
      window.removeEventListener("popstate", change);
      window.removeEventListener("jawiz-pesan", tell);
      window.removeEventListener("jawiz-bunyi", bunyi);
      window.removeEventListener("online", online);
      document.removeEventListener("visibilitychange", wake);
      window.removeEventListener("jawiz-baharu", fresh);
    };
  }, []);
  // Dashboard cikgu menunjukkan siapa yang sedang membuka JawiZ. Peranti yang ditinggalkan tidak dikira.
  useEffect(() => {
    if (!account) return;
    let used = Date.now(), sent = Date.now();
    const use = () => (used = Date.now());
    const ping = () => {
      // Sentuhan di dalam game berlaku dalam bingkai sendiri dan tidak kelihatan di sini
      const limit = document.activeElement?.tagName === "IFRAME" ? 12e5 : 3e5;
      if (document.visibilityState !== "visible" || synced.current !== account.id) return;
      if (Date.now() - used > limit || Date.now() - sent < 4e4) return;
      sent = Date.now();
      // 42501: akses ditutup semasa JawiZ sedang dibuka
      hadir(account, read(account.id).last).catch((e) => e?.code === "42501" && openAccount());
    };
    const seen = () => {
      if (document.visibilityState !== "visible") return;
      use();
      ping();
    };
    const events = ["pointerdown", "keydown", "scroll"];
    events.forEach((e) => window.addEventListener(e, use, { passive: true, capture: true }));
    document.addEventListener("visibilitychange", seen);
    const t = setInterval(ping, 45e3);
    return () => {
      clearInterval(t);
      events.forEach((e) => window.removeEventListener(e, use, { capture: true }));
      document.removeEventListener("visibilitychange", seen);
    };
  }, [account?.id]);
  // Seorang anak sahaja: terus masuk. Anak kedua yang ditambah pada peranti lain tidak mengganggu sesi ini.
  useEffect(() => {
    if (account && ready && !dipilih && adik.length === 1) pilihAnak(1);
  }, [account?.id, ready, dipilih, adik.length]);
  useEffect(() => {
    document.title = tabTitle(at);
  }, [at]);
  useEffect(() => {
    if (!note) return;
    const t = setTimeout(() => say(""), 3200);
    return () => clearTimeout(t);
  }, [note]);
  // Pembaca skrin diberitahu halaman berubah
  const first = useRef(true);
  useEffect(() => {
    if (first.current) return void (first.current = false);
    title.current?.focus({ preventScroll: true });
  }, [p, num, sub]);
  const guarded = (act) => {
    if (!jaga.on) return act();
    ask(() => act);
  };
  function go(to, id, again = false, section, back = false) {
    guarded(() => move(to, id, again, section, back));
  }
  function move(to, id, again, section, back) {
    const next = url(to, id, section),
      now = location.pathname;
    openHelp(false);
    setTour(false);
    if (again || now === next) {
      restart((x) => x + 1);
      window.scrollTo(0, 0);
    }
    if (now === next) return;
    const swap = again || back || (to === p && to === "nota");
    if (!swap) history.replaceState({ ...history.state, y: window.scrollY }, "");
    if (!swap) spot.current++;
    history[swap ? "replaceState" : "pushState"](
      { n: spot.current, from: back ? null : swap ? history.state?.from : now },
      "",
      next,
    );
    page(parse(next));
    window.scrollTo(0, 0);
  }
  // Butang kembali: halaman asal jika sesuai, jika tidak induk skrin ini. Labelnya sentiasa menyebut destinasi.
  const from = history.state?.from ? parse(history.state.from) : null,
    loose = parent[p] || p === "panduan" || p === "hilang",
    viaHistory =
      !!from &&
      from.p !== "hilang" &&
      !activity.includes(from.p) &&
      !samePlace(from, at) &&
      (!!loose || from.p === "home"),
    dest = viaHistory ? from : up(at);
  const back = () =>
    guarded(() => (viaHistory ? history.back() : move(dest.p, dest.id, false, undefined, true)));
  const trail = [];
  for (let r = up(at); ; r = up(r)) {
    trail.unshift(r);
    if (r.p === "home") break;
  }
  async function share() {
    const link = { title: tabTitle(at), url: location.origin + location.pathname };
    try {
      if (navigator.share) await navigator.share(link);
      else {
        await navigator.clipboard.writeText(link.url);
        pesan("Pautan disalin. Tampal dalam WhatsApp.");
      }
    } catch (e) {
      if (e.name !== "AbortError") pesan("Salin pautan daripada bar alamat pelayar.");
    }
  }
  const day = (kind) => save("hari", markDay(pandang(read(who), anak).hari, kind));
  function finish(id, mode, n, hits, total) {
    const k = mode + id,
      prev = data[k];
    save(k, {
      id,
      mode,
      stars: Math.max(n, prev?.stars || 0),
      dapat: n,
      hits,
      total,
      tries: (prev?.tries || 0) + 1,
      date: Date.now(),
    });
    day(mode === "kuiz" ? "kuiz" : "main");
  }
  // Tekap yang berjaya dikira sebagai permainan, tanpa bintang
  function finishTrace(id) {
    if (!data["tekap" + id]) save("tekap" + id, true);
    day("main");
  }
  function openLesson(i, id = c.id) {
    save("last", { id, i, t: Date.now() });
    go("nota", id, false, i);
  }
  function finishTopic(id, i) {
    save("baca" + id + "-" + i, true);
    day("baca");
  }
  const stars = starsOf(data);
  const member = !!data.profile && (!wajibAkaun || !!account),
    mode = p === "susun" && !spellable(c) ? "padan" : p,
    lagu = loading || !member || sekat ? null : laguSkrin(mode, c.id);
  useMuzik(lagu);
  const props = { go, data, c, videos, openLesson, finishTopic, finishTrace, s, p };
  // Peserta yang baru kembali dari Google: tunggu rekodnya, jangan tunjuk halaman pertama
  if (loading || (!ready && awaiting && !member))
    return (
      <div className="splash" role="status">
        <Logo />
        <div aria-hidden="true" />
        <b>Memuatkan dunia Jawi…</b>
      </div>
    );
  if (sekat && account) return <AksesDitutup account={account} emel={emel} semak={openAccount} />;
  const open = ["panduan", "hilang"].includes(p);
  if (!member && !open) {
    return (
      <Welcome
        key={who}
        ready={ready}
        google={google}
        emel={emel}
        account={account}
        note={note}
        go={go}
        naming={!!account || (!wajibAkaun && !!history.state?.nama)}
        ada={!account && !!data.profile}
        step={() => {
          spot.current++;
          history.pushState({ ...history.state, n: spot.current, nama: true }, "");
          page({ ...at });
        }}
        target={!["home", "profil", "hasil"].includes(p) && tabTitle(at).replace(" • JawiZ", "")}
        enter={(v) => {
          save("profile", { name: v.name, watak: v.watak });
          window.scrollTo(0, 0);
          if (home) setTour(true);
        }}
      />
    );
  }
  if (account && !dipilih && adik.length > 1 && !open)
    return (
      <PilihAnak
        semua={semua}
        adik={adik}
        pic={(x) => picOf(who + (x.n > 1 ? ".k" + x.n : ""), x)}
        pilih={(n) => {
          pilihAnak(n);
          window.scrollTo(0, 0);
        }}
      />
    );
  const focus = activity.includes(p);
  const sound = (
    <button
      className="round"
      aria-label={muted ? "Hidupkan bunyi" : "Matikan bunyi"}
      onClick={() => {
        localStorage.mute = muted ? "0" : "1";
        dispatchEvent(new Event("jawiz-bunyi"));
        tone();
        pesan(muted ? "Bunyi dihidupkan" : "Bunyi dimatikan");
      }}
    >
      {muted ? <VolumeX /> : <Volume2 />}
    </button>
  );
  return (
    <div className={"app" + (focus ? " focus" : "")}>
      <a className="skip" href="#kandungan" onClick={(e) => (e.preventDefault(), title.current?.focus())}>
        Terus ke kandungan
      </a>
      <header>
        <div className="wrap line">
          <button aria-label="JawiZ, ke halaman utama" onClick={() => go("home")}>
            <Logo />
          </button>
          <div className="line controls">
            {member && (
              <button
                className="pill"
                aria-label={stars + " bintang, lihat Hasil Saya"}
                onClick={() => go("hasil")}
              >
                <Star fill="#ffda32" color="#ef9415" />
                {stars}
              </button>
            )}
            {sound}
            <button
              onClick={() => go(member ? "profil" : "home")}
              aria-label={member ? "Buka profil " + profile.name : "Mula guna JawiZ"}
              className="kid"
            >
              <span>{member ? profile.name : "Mula"}</span>
              <img className="avatar" src={profile.pic} alt="" />
            </button>
          </div>
        </div>
      </header>
      {!home && (
        <div className={"bar" + (stuck ? " lekat" : "")}>
          <div className="wrap inside line">
            <button className="kembali" onClick={back}>
              <ArrowLeft strokeWidth={3} />
              <span>
                <small>Kembali ke</small>
                {label(dest)}
              </span>
            </button>
            <div className="line tools">
              {lagu && (
                <SuisMuzik
                  className="round"
                  selepas={(hidup) => pesan(hidup ? "Muzik dihidupkan" : "Muzik dimatikan")}
                />
              )}
              {focus && <span className="soundtool">{sound}</span>}
              {["bab", "main", "tonton", "cerita", ...activity].includes(p) && (
                <button className="round" aria-label="Kongsi pautan halaman ini" onClick={share}>
                  <Share2 />
                </button>
              )}
              {tips[p] && (
                <button className="round tanya" aria-label="Bantuan untuk skrin ini" onClick={() => openHelp(true)}>
                  <CircleHelp />
                </button>
              )}
            </div>
          </div>
        </div>
      )}
      <main key={anak + p + (num ?? "") + (sub ?? "") + key} className={"wrap " + (!home ? "inside" : "")}>
        {error && (
          <p role="alert" className="ribbon">
            {error}
          </p>
        )}
        {!home && (
          <div className="title">
            <h1 ref={title} tabIndex={-1} id="kandungan">
              {mode !== p ? names[mode] : heading(at)}
            </h1>
            <ol className="jejak" aria-label="Lokasi halaman">
              {trail.map((r) => (
                <li key={r.p + r.id}>
                  <button onClick={() => go(r.p, r.id)}>{label(r)}</button>
                  <ChevronRight size={14} />
                </li>
              ))}
              <li aria-current="page">{mode !== p ? names[mode] : heading(at)}</li>
            </ol>
          </div>
        )}
        <Selamat>
          <Suspense
            fallback={
              <p className="muat" role="status">
                Memuatkan…
              </p>
            }
          >
            {home ? (
              <Home {...props} profile={profile} />
            ) : p === "cerita" ? (
              <Cerita nama={num} go={go} />
            ) : menu.some(([k]) => k === p) ? (
              <List {...props} />
            ) : p === "panduan" ? (
              <Panduan
                page={num}
                go={go}
                install={promptInstall}
                tour={() => {
                  go("home");
                  if (member) setTimeout(() => setTour(true), 60);
                }}
              />
            ) : p === "hilang" ? (
              <section className="panel center lost">
                <img src="/pose2.webp" width="150" alt="" />
                <h2>Alamat ini tiada dalam JawiZ</h2>
                <p>Mungkin pautan tersalah taip. Pilih salah satu di bawah.</p>
                <button className="lime wide" onClick={() => go("home")}>
                  Ke halaman utama
                </button>
                <div className="twins">
                  <button className="soft" onClick={() => go("edu")}>
                    Lihat 22 bab
                  </button>
                  <button className="soft" onClick={() => go("panduan")}>
                    Buka panduan
                  </button>
                </div>
              </section>
            ) : p === "profil" ? (
              <Profile
                profilAda={profilAda}
                adik={adik}
                anak={anak}
                semua={semua}
                gambar={(x) => picOf(who + (x.n > 1 ? ".k" + x.n : ""), x)}
                pilihAnak={(n) => {
                  pilihAnak(n);
                  pesan("Sekarang giliran " + adik.find((x) => x.n === n).name);
                  go("home");
                }}
                tambahAnak={tambahAnak}
                padamAnak={padamAnak}
                account={account}
                google={google}
                emel={emel}
                pending={pending}
                profile={profile}
                install={promptInstall}
                go={go}
                wipe={() => {
                  store("guest", {});
                  delete localStorage["pic.guest"];
                  location.assign("/");
                }}
                save={(v) => {
                  if (!ready) return warn("Tunggu sebentar sehingga akaun siap.");
                  const watak = watakOf(v.pic);
                  if (watak == null) localStorage["pic." + gambar] = v.pic;
                  else delete localStorage["pic." + gambar];
                  save("profile", { ...data.profile, name: v.name, ...(watak != null && { watak }) });
                  pesan("Profil disimpan");
                  go("home");
                }}
              />
            ) : p === "hasil" ? (
              <Results go={go} data={data} />
            ) : isArked(p) ? (
              <ArkedMain key={p + num} slug={p} c={c} data={data} finish={finish} back={back} guarded={guarded} />
            ) : modeNames[p] ? (
              <Play chapter={c} mode={mode} finish={finish} go={go} />
            ) : (
              <Chapter {...props} />
            )}
          </Suspense>
        </Selamat>
      </main>
      <nav aria-label="Menu utama">
        <div>
          {nav.map(([k, text, Icon, inner]) => {
            const on = p === k || inner.includes(p);
            return (
              <button
                key={k}
                aria-current={on ? "page" : undefined}
                className={on ? "active" : ""}
                onClick={() => go(k)}
              >
                <Icon strokeWidth={2.4} />
                <span>{text}</span>
              </button>
            );
          })}
        </div>
      </nav>
      {leaving && (
        <Keluar
          stay={() => ask(null)}
          leave={() => {
            jaga.on = false;
            ask(null);
            leaving();
          }}
        />
      )}
      {help && tips[p] && <Tips p={p} go={go} close={() => openHelp(false)} />}
      {tour && home && <Tour close={() => setTour(false)} />}
      <div className="pesan" role="status">
        {note && <span key={note}>{note}</span>}
      </div>
      {update && (
        <button className="toast" onClick={() => guarded(() => location.reload())}>
          <RefreshCcw /> Versi baharu sedia. Ketik untuk buka.
        </button>
      )}
    </div>
  );
}
createRoot(document.getElementById("root")).render(<App />);
if (import.meta.env.PROD && "serviceWorker" in navigator) {
  const had = !!navigator.serviceWorker.controller;
  navigator.serviceWorker.addEventListener("controllerchange", () => {
    if (had) window.dispatchEvent(new Event("jawiz-baharu"));
  });
  navigator.serviceWorker.register("/sw.js");
}
