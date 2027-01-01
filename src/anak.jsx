// Beberapa anak dalam satu akaun: pilih siapa yang belajar, tambah dan padam profil.
import React, { useEffect, useRef, useState } from "react";
import { Check, ChevronRight, Star, Trash2, UserPlus, X } from "lucide-react";
import { HAD_ANAK, book, pandang, perfect, starsOf } from "./progress";
const ringkas = (semua, n) => {
  const d = pandang(semua, n);
  return starsOf(d) + " bintang · " + book.filter((b) => perfect(d, b.id)).length + " pelekat";
};
export function PilihAnak({ semua, adik, pic, pilih }) {
  return (
    <div className="welcome">
      <section className="panel center siapa">
        <img className="hello readers" src="/bersama.webp" alt="Dua sahabat membaca buku bersama" />
        <h1>Siapa belajar sekarang?</h1>
        <p>Bintang dan pelekat disimpan dalam profil yang dipilih.</p>
        <div className="anakgrid">
          {adik.map((x) => (
            <button key={x.n} onClick={() => pilih(x.n)}>
              <img className="avatar" src={pic(x)} alt="" />
              <b>{x.name}</b>
              <small>
                <Star size={14} /> {starsOf(pandang(semua, x.n))}
                <span className="sr"> bintang</span>
              </small>
            </button>
          ))}
        </div>
        <p className="fine">Tambah atau padam profil di halaman Profil.</p>
      </section>
    </div>
  );
}
function Tambah({ tutup, tambah }) {
  const ref = useRef(),
    [name, set] = useState(""),
    [watak, pilih] = useState(0),
    [busy, work] = useState(false),
    [msg, say] = useState("");
  useEffect(() => ref.current.showModal(), []);
  return (
    <dialog ref={ref} className="sheet" onClose={tutup} aria-labelledby="tambah-anak">
      <button type="button" className="round shut" aria-label="Tutup" onClick={() => ref.current.close()}>
        <X />
      </button>
      <h2 id="tambah-anak">Tambah profil</h2>
      <form
        onSubmit={async (e) => {
          e.preventDefault();
          work(true);
          say("");
          const gagal = await tambah({ name: name.trim(), watak });
          if (!gagal) return;
          say(gagal);
          work(false);
        }}
      >
        <div className="avatars">
          {[0, 1, 2, 3].map((i) => (
            <button
              type="button"
              key={i}
              aria-label={"Watak " + (i + 1)}
              aria-pressed={i === watak}
              className={i === watak ? "chosen" : ""}
              onClick={() => pilih(i)}
            >
              <img className="avatar" src={"/a" + i + ".webp"} alt="" />
            </button>
          ))}
        </div>
        <label>
          Nama panggilan
          <input
            className="input"
            required
            autoFocus
            maxLength="15"
            autoComplete="off"
            value={name}
            onChange={(e) => set(e.target.value)}
          />
        </label>
        <button className="lime wide" disabled={busy || !name.trim()}>
          {busy ? "Menyimpan…" : "Simpan dan mula belajar"}
        </button>
        <p className="fine" role="status">{msg}</p>
      </form>
    </dialog>
  );
}
export function SenaraiAnak({ semua, adik, anak, gambar, pilihAnak, tambahAnak, padamAnak }) {
  const [buka, set] = useState(false);
  return (
    <section className="panel anak">
      <h2>Siapa belajar?</h2>
      <p>Adik-beradik boleh berkongsi akaun ini. Setiap profil ada bintang, pelekat dan markah sendiri.</p>
      <ul>
        {adik.map((x) => (
          <li key={x.n} className={x.n === anak ? "kini" : ""}>
            <button className="pilihanak" aria-current={x.n === anak ? "true" : undefined} disabled={x.n === anak} onClick={() => pilihAnak(x.n)}>
              <img className="avatar" src={gambar(x)} alt="" />
              <span>
                <b>{x.name}</b>
                <small>{ringkas(semua, x.n)}</small>
              </span>
              {x.n === anak ? (
                <em>
                  <Check size={16} strokeWidth={3} /> Sedang belajar
                </em>
              ) : (
                <ChevronRight />
              )}
            </button>
            {x.n > 1 && (
              <button
                className="buanganak"
                aria-label={"Padam profil " + x.name}
                onClick={() =>
                  confirm("Padam profil " + x.name + "? Semua bintang, pelekat dan markah " + x.name + " dipadam selama-lamanya. Profil lain tidak terjejas.") &&
                  padamAnak(x.n)
                }
              >
                <Trash2 size={20} />
              </button>
            )}
          </li>
        ))}
      </ul>
      {adik.length < HAD_ANAK ? (
        <button className="lime wide" onClick={() => set(true)}>
          <UserPlus /> Tambah profil
        </button>
      ) : (
        <p className="fine">Had {HAD_ANAK} profil bagi satu akaun sudah dicapai.</p>
      )}
      {buka && <Tambah tutup={() => set(false)} tambah={tambahAnak} />}
    </section>
  );
}
