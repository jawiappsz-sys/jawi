import React from "react";
import {
  ArrowRight,
  BookOpen,
  ChevronRight,
  Download,
  Gamepad2,
  CircleHelp,
  Smartphone,
  Star,
  Sticker,
  UserRound,
  Compass,
} from "lucide-react";
import { enabled, wajibAkaun, caraLast, profilLast } from "./cloud";
// Laman tanpa log masuk: semua petunjuk akaun Google tidak ditunjukkan
const roles = [
  ["belajar", "Cara belajar", "Dari pilih bab sampai dapat pelekat", BookOpen],
  ["akaun", "Akaun", "Simpan kemajuan dan sambung di peranti lain", UserRound],
  ["pasang", "Pasang di telefon", "Buka JawiZ seperti aplikasi biasa", Smartphone],
  ["soalan", "Soalan lazim", enabled ? "Kemajuan hilang, tiada bunyi, dua pengguna" : "Kemajuan hilang, tiada bunyi, pasang aplikasi", CircleHelp],
].filter(([k]) => enabled || k !== "akaun");
// [gambar, tajuk, ayat, butang, tujuan]
const guides = {
  belajar: {
    intro: "Ikut langkah ini untuk siapkan satu bab.",
    steps: [
      ["utama", "Ketik butang hijau", "Di halaman Utama, butang hijau membuka pelajaran seterusnya. JawiZ ingat tempat kamu berhenti.", "Ke halaman Utama", ["home"]],
      ["bab", "Ikut laluan bab", "Setiap bab ada tiga langkah: Baca, Main dan Kuiz. Langkah yang perlu dibuat sekarang bersinar hijau.", "Buka Bab 1", ["bab", 1]],
      ["nota", "Baca topik", "Lihat kad bergerak dan ketik kad contoh untuk membesarkannya. Sudah faham? Ketik “Faham, seterusnya”.", "Baca topik pertama", ["nota", 1, 0]],
      ["main", "Main satu permainan", "Pilih game khas bab itu, atau Cari Planet, Padan Bintang, Susun Huruf dan Tekap Jawi. Satu permainan sudah cukup.", "Pilih permainan", ["main", 1]],
      ["kuiz", "Jawab kuiz", "Tersilap? Kamu boleh cuba sekali lagi. Semua tepat pada cubaan pertama membuka pelekat bab.", "Jawab kuiz Bab 1", ["kuiz", 1]],
      ["pdf", "Latih tulisan tangan", "Setiap bab ada 9 atau 10 halaman latihan A4 dan skema jawapan. Cetak, tulis dan semak sendiri.", "Buka Koleksi Bundle", ["pdf"]],
    ],
    after: ["Mahu patah balik?", "Butang putih di atas sentiasa menyebut ke mana ia membawa kamu, contohnya “Kembali ke Bab 1”."],
  },
  akaun: {
    intro: "Akaun menyimpan bintang, pelekat dan topik yang sudah dibaca.",
    steps: [
      ["masuk", "Log masuk", "Guna e-mel yang sama semasa pembelian. Ketik butang Google di halaman pertama, kemudian pilih akaun kamu.", "Buka Profil", ["profil"]],
      ["nama", "Pilih watak dan nama", "Guna nama panggilan sahaja. Nama dan watak boleh ditukar pada bila-bila masa." + (profilLast() ? " Ada adik-beradik? Tambah profil dalam Profil." : ""), "Tukar nama atau watak", ["profil"]],
      ["akaun", "Semak simpanan", "Profil menunjukkan “Kemajuan disimpan dalam akaun”. Tanpa Internet, kemajuan menunggu dan dihantar kemudian.", "Semak Profil", ["profil"]],
      ["hasil", "Sambung di peranti lain", "Masuk dengan e-mel yang sama. Bintang, pelekat dan topik terakhir muncul semula.", "Lihat Hasil Saya", ["hasil"]],
    ],
    after: ["Apa yang disimpan?", "E-mel, nama panggilan, watak dan kemajuan belajar bagi setiap profil. Foto profil kekal pada peranti. Semua rekod boleh dipadam sendiri dalam Profil."],
  },
};
const install = [
  ["iPhone dan iPad", "Buka JawiZ dalam Safari.", "Ketik butang Kongsi.", "Pilih “Tambah ke Skrin Utama”, kemudian ketik Tambah."],
  ["Android", "Buka JawiZ dalam Chrome.", "Ketik menu tiga titik.", "Pilih “Pasang aplikasi” atau “Tambah ke skrin utama”."],
  ["Komputer", "Buka JawiZ dalam Chrome atau Edge.", "Klik ikon pasang di hujung bar alamat.", "Klik Pasang."],
];
// Ditunjukkan hanya apabila log masuk e-mel dihidupkan dalam Supabase
const soalanEmel = [
  ["E-mel saya bukan Gmail. Boleh log masuk?", "Boleh. Taip e-mel Yahoo, Outlook, iCloud atau e-mel lain di halaman log masuk, tekan “Hantar kod ke e-mel”, kemudian taip kod yang diterima. Tiada kata laluan diperlukan."],
  ["Kod log masuk tidak sampai.", "Tunggu seminit, kemudian semak folder Spam atau Junk. Pastikan ejaan e-mel betul sebelum meminta kod baharu."],
];
const faq = [
  ["E-mel mana yang perlu digunakan?", "Guna e-mel yang sama semasa pembelian JawiZ. E-mel lain dikira sebagai akaun yang berasingan."],
  ["Kemajuan saya hilang. Kenapa?", wajibAkaun ? "Semak e-mel dalam Profil. Kemajuan disimpan mengikut e-mel, jadi masuk dengan e-mel yang sama seperti sebelum ini." : enabled ? "Tanpa akaun, kemajuan disimpan dalam pelayar pada peranti itu sahaja. Masuk dengan Google supaya kemajuan disimpan dalam akaun dan muncul pada peranti lain." : "Kemajuan disimpan dalam pelayar pada peranti itu sahaja. Buka JawiZ dalam pelayar dan peranti yang sama, dan jangan kosongkan data pelayar."],
  ["Ada adik-beradik. Perlukah e-mel lain?", "Tidak perlu. Buka Profil dan ketik “Tambah profil”. Setiap profil ada bintang, pelekat dan markah sendiri dalam akaun yang sama, sehingga lima profil."],
  ["Jika nama ditukar, hilangkah kemajuan?", "Tidak. Menukar nama hanya mengubah nama profil itu. Untuk adik-beradik, tambah profil baharu supaya kemajuan tidak bercampur."],
  ["Bolehkah dua orang guna satu telefon?", profilLast() ? "Boleh. Setiap kali JawiZ dibuka, pilih siapa yang belajar. Untuk bertukar di tengah jalan, ketik gambar watak di penjuru atas dan pilih profil lain." : "Boleh. Log keluar dalam Profil, kemudian masuk dengan e-mel yang lain. Kemajuan setiap akaun berasingan."],
  ["Bagaimana tahu bab mana yang perlu diulang?", "Buka Hasil Saya. Bab yang markah kuiznya di bawah 60% disenaraikan di bawah “Cuba sekali lagi”."],
  ["Dahulu belajar tanpa akaun. Hilangkah jika log masuk?", "Tidak. Kemajuan pada peranti itu dipindahkan ke akaun yang pertama masuk."],
  ["E-mel saya Yahoo, bukan Gmail. Boleh masuk?", caraLast().emel ? "Boleh. Di halaman pertama, taip alamat Yahoo kamu di bawah butang Google, kemudian masukkan kod yang dihantar ke e-mel itu." : "Boleh. Di halaman pertama, buka “Guna Yahoo atau e‑mel lain” dan ikut empat langkahnya. Selepas itu, butang Google berfungsi dengan alamat Yahoo kamu."],
  ["Google tidak membenarkan log masuk.", "Buka JawiZ dalam Chrome atau Safari. Google menyekat log masuk daripada pelayar dalam aplikasi seperti Instagram dan Facebook."],
  ["Kenapa butang “Dengar” tiada?", "Butang itu muncul jika peranti mempunyai suara Bahasa Melayu atau Bahasa Indonesia. Suara boleh ditambah dalam tetapan bahasa peranti."],
  ["Bagaimana mematikan muzik?", "Tekan butang not muzik di bahagian atas game, kuiz atau nota. JawiZ mengingati pilihan kamu untuk semua skrin."],
  ["Tiada bunyi langsung.", "Semak ikon pembesar suara di bahagian atas JawiZ, kemudian kelantangan peranti."],
  ["Bolehkah guna tanpa Internet?", "Boleh, selepas JawiZ dibuka sekali dengan Internet sehingga selesai dimuat. PDF perlu dibuka sekali dahulu. Video memerlukan Internet."],
  ["Bagaimana mendapat pelekat?", "Jawab semua soalan kuiz bab dengan tepat pada cubaan pertama. Kuiz boleh diulang seberapa banyak kali."],
  ["Kenapa video belum ada?", "Video dimuat naik mengikut bab apabila siap. Sementara itu, setiap topik mempunyai kad bergerak."],
  ["Bagaimana menukar nama atau watak?", "Ketik gambar watak di penjuru atas, tukar nama atau watak, kemudian ketik “Simpan profil”."],
].filter(([q]) => profilLast() || !/adik-beradik|nama ditukar/.test(q)).filter(([q]) => enabled || !/dua orang|adik-beradik|nama ditukar|log masuk|E-mel mana/.test(q));
export function Panduan({ page, go, tour, install: prompt }) {
  const g = (enabled || page !== "akaun") && guides[page];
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
                <p>{pic === "masuk" && caraLast().emel ? "Guna e-mel yang sama semasa pembelian. Pilih akaun Google, atau taip e-mel lain seperti Yahoo dan masukkan kod yang dihantar." : text}</p>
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
          {[...faq.slice(0, 1), ...(caraLast().emel ? soalanEmel : []), ...faq.slice(1)].map(([q, a]) => (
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
