import React from "react";
import {
  ArrowRight,
  BookOpen,
  ChevronRight,
  Download,
  Gamepad2,
  GraduationCap,
  CircleHelp,
  Heart,
  Smartphone,
  Star,
  Sticker,
  UserRound,
  Compass,
} from "lucide-react";
const roles = [
  ["murid", "Saya murid", "Dari pilih bab sampai dapat pelekat", UserRound],
  ["ibu-bapa", "Saya ibu bapa", "Teman anak, semak hasil dan cetak latihan", Heart],
  ["guru", "Saya guru", "Guna di kelas dan kongsi pautan bab", GraduationCap],
  ["pasang", "Pasang di telefon", "Buka JawiZ seperti aplikasi biasa", Smartphone],
  ["soalan", "Soalan lazim", "Kemajuan hilang, tiada bunyi, dua anak", CircleHelp],
];
// [gambar, tajuk, ayat, butang, tujuan]
const guides = {
  murid: {
    intro: "Ikut lima langkah ini untuk siapkan satu bab.",
    steps: [
      ["utama", "Ketik butang hijau", "Di halaman Utama, butang hijau membuka pelajaran seterusnya. JawiZ ingat tempat kamu berhenti.", "Ke halaman Utama", ["home"]],
      ["bab", "Ikut laluan bab", "Setiap bab ada tiga langkah: Baca, Main dan Kuiz. Langkah yang perlu dibuat sekarang bersinar hijau.", "Buka Bab 1", ["bab", 1]],
      ["nota", "Baca topik", "Lihat kad bergerak dan ketik kad contoh untuk membesarkannya. Sudah faham? Ketik “Faham, seterusnya”.", "Baca topik pertama", ["nota", 1, 0]],
      ["main", "Main satu permainan", "Pilih game khas bab itu, atau Cari Planet, Padan Bintang, Susun Huruf dan Tekap Jawi. Satu permainan sudah cukup.", "Pilih permainan", ["main", 1]],
      ["kuiz", "Jawab kuiz", "Tersilap? Kamu boleh cuba sekali lagi. Semua tepat pada cubaan pertama membuka pelekat bab.", "Jawab kuiz Bab 1", ["kuiz", 1]],
    ],
    after: ["Mahu patah balik?", "Butang putih di atas sentiasa menyebut ke mana ia membawa kamu, contohnya “Kembali ke Bab 1”."],
  },
  "ibu-bapa": {
    intro: "Lima belas minit sehari sudah memadai. Ini cara menemani anak.",
    steps: [
      ["nama", "Mulakan dengan nama anak", "Pilih watak dan taip nama panggilan. Tiada e-mel atau kata laluan diperlukan.", "Semak profil", ["profil"]],
      ["nota", "Satu sesi, satu topik", "Duduk bersama ketika anak membaca satu topik. Minta anak sebut perkataan sebelum mengetik kad.", "Buka Edu Games", ["edu"]],
      ["ibu", "Semak Ruang ibu bapa", "Lihat bab yang siap, bab yang perlu diulang dan cadangan untuk minggu ini.", "Buka Ruang ibu bapa", ["ibu"]],
      ["pdf", "Cetak lembaran latihan", "Setiap bab ada latihan A4 dan jawapan. Tulisan tangan membantu anak ingat bentuk huruf.", "Buka Koleksi Bundle", ["pdf"]],
      ["hasil", "Raikan pelekat", "Buka album Hasil Anak bersama-sama. Pelekat muncul apabila kuiz bab mendapat markah penuh.", "Lihat Hasil Anak", ["hasil"]],
    ],
    after: ["Di mana kemajuan disimpan?", "Dalam pelayar pada peranti ini. Guna telefon atau tablet yang sama supaya kemajuan anak bersambung."],
  },
  guru: {
    intro: "JawiZ boleh digunakan di kelas hari ini tanpa akaun.",
    steps: [
      ["bab", "Paparkan di skrin kelas", "Buka satu bab pada papan pintar atau projektor. Kad bergerak menunjukkan cara huruf bersambung.", "Pilih bab", ["edu"]],
      ["kongsi", "Kongsi pautan bab", "Setiap bab, topik dan kuiz ada alamat sendiri. Ketik ikon kongsi, kemudian hantar ke kumpulan kelas.", "Cuba dengan Bab 1", ["bab", 1]],
      ["pdf", "Cetak latihan dan skema", "Latihan 22 bab dan skema jawapan disediakan sebagai fail berasingan.", "Buka Koleksi Bundle", ["pdf"]],
      ["guru", "Lihat contoh Ruang guru", "Paparan ini menunjukkan rekod murid dan bab yang perlu dibimbing. Nama di dalamnya rekaan.", "Buka Ruang guru", ["guru"]],
    ],
    after: ["Akaun kelas belum dibuka", "Kod kelas, PIN murid dan rekod sebenar akan berfungsi selepas akaun kelas diaktifkan. Buat masa ini murid belajar tanpa akaun."],
  },
};
const install = [
  ["iPhone dan iPad", "Buka JawiZ dalam Safari.", "Ketik butang Kongsi.", "Pilih “Tambah ke Skrin Utama”, kemudian ketik Tambah."],
  ["Android", "Buka JawiZ dalam Chrome.", "Ketik menu tiga titik.", "Pilih “Pasang aplikasi” atau “Tambah ke skrin utama”."],
  ["Komputer", "Buka JawiZ dalam Chrome atau Edge.", "Klik ikon pasang di hujung bar alamat.", "Klik Pasang."],
];
const faq = [
  ["Kemajuan anak saya hilang. Kenapa?", "Kemajuan disimpan dalam pelayar pada peranti yang digunakan. Ia tidak muncul pada telefon lain, dalam mod penyamaran, atau selepas data pelayar dipadam."],
  ["Bolehkah dua anak guna satu telefon?", "Satu pelayar menyimpan satu profil. Anak kedua boleh menggunakan pelayar lain, contohnya Chrome untuk kakak dan Safari untuk adik."],
  ["Kenapa butang “Dengar” tiada?", "Butang itu muncul jika peranti mempunyai suara Bahasa Melayu atau Bahasa Indonesia. Suara boleh ditambah dalam tetapan bahasa peranti."],
  ["Tiada bunyi langsung.", "Semak ikon pembesar suara di bahagian atas JawiZ, kemudian kelantangan peranti."],
  ["Bolehkah guna tanpa Internet?", "Boleh, selepas JawiZ dibuka sekali dengan Internet sehingga selesai dimuat. PDF perlu dibuka sekali dahulu. Video memerlukan Internet."],
  ["Bagaimana mendapat pelekat?", "Jawab semua soalan kuiz bab dengan tepat pada cubaan pertama. Kuiz boleh diulang seberapa banyak kali."],
  ["Kenapa video belum ada?", "Video dimuat naik mengikut bab apabila siap. Sementara itu, setiap topik mempunyai kad bergerak."],
  ["Bagaimana menukar nama atau watak?", "Ketik gambar watak di penjuru atas, tukar nama atau watak, kemudian ketik “Simpan profil”."],
];
export function Panduan({ page, go, tour, install: prompt }) {
  const g = guides[page];
  if (g)
    return (
      <>
        <p className="pengantar">{g.intro}</p>
        <ol className="tutorial">
          {g.steps.map(([pic, head, text, cta, to], i) => (
            <li key={head} className="panel">
              <div className="telefon">
                <img src={"/bantuan/" + pic + ".webp"} width="390" height="640" loading={i ? "lazy" : undefined} alt={"Paparan: " + head} />
              </div>
              <div>
                <span className="nombor">{i + 1}</span>
                <h2>{head}</h2>
                <p>{text}</p>
                <button className="soft" onClick={() => go(to[0], to[1], false, to[2])}>
                  {cta} <ArrowRight size={18} />
                </button>
              </div>
            </li>
          ))}
        </ol>
        <section className="nota-kecil">
          <h3>{g.after[0]}</h3>
          <p>{g.after[1]}</p>
        </section>
        <Others page={page} go={go} />
      </>
    );
  if (page === "pasang")
    return (
      <>
        <p className="pengantar">Ikon JawiZ akan muncul di skrin utama dan boleh dibuka tanpa Internet.</p>
        {prompt && (
          <button className="lime wide pasang" onClick={() => prompt.prompt()}>
            <Download /> Pasang sekarang
          </button>
        )}
        <div className="cara">
          {install.map(([device, ...steps]) => (
            <section className="panel" key={device}>
              <h2>{device}</h2>
              <ol className="langkah">
                {steps.map((x) => (
                  <li key={x}>{x}</li>
                ))}
              </ol>
            </section>
          ))}
        </div>
        <Others page={page} go={go} />
      </>
    );
  if (page === "soalan")
    return (
      <>
        <div className="faq">
          {faq.map(([q, a]) => (
            <details key={q} name="faq">
              <summary>
                {q}
                <ChevronRight />
              </summary>
              <p>{a}</p>
            </details>
          ))}
        </div>
        <Others page={page} go={go} />
      </>
    );
  return (
    <>
      <section className="aliran" aria-label="Aliran belajar">
        <h2>Satu bab, empat perhentian</h2>
        <ol>
          {[
            [BookOpen, "Baca", "Semua topik"],
            [Gamepad2, "Main", "Satu permainan"],
            [Star, "Kuiz", "Jawab soalan"],
            [Sticker, "Pelekat", "Markah penuh"],
          ].map(([Icon, a, b]) => (
            <li key={a}>
              <span>
                <Icon />
              </span>
              <b>{a}</b>
              <small>{b}</small>
            </li>
          ))}
        </ol>
        <button className="lime wide" onClick={tour}>
          <Compass /> Tunjuk saya di skrin
        </button>
      </section>
      <h2>Pilih panduan</h2>
      <Others go={go} />
    </>
  );
}
function Others({ page, go }) {
  return (
    <>
      {page && <h2>Panduan lain</h2>}
      <div className="stack dua">
        {roles
          .filter(([k]) => k !== page)
          .map(([k, head, sub, Icon]) => (
            <button className="row peranan" key={k} onClick={() => go("panduan", k)}>
              <span className="num">
                <Icon />
              </span>
              <div>
                <h3>{head}</h3>
                {sub}
              </div>
              <ChevronRight />
            </button>
          ))}
      </div>
    </>
  );
}
