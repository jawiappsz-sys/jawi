import React, { useEffect, useState } from "react";
import { enabled, wajibAkaun, login, logout, hantarKod, sahkanKod, removeAccount } from "./cloud";
import { SenaraiAnak } from "./anak";
import {
  Camera,
  Check,
  Download,
  ChevronRight,
  LogOut,
  Compass,
  ArrowLeft,
  ArrowRight,
  CircleCheck,
  CloudOff,
  ExternalLink,
  Mail,
  Trash2,
} from "lucide-react";
// Logo rasmi Google untuk butang log masuk
const G = () => (
  <svg viewBox="0 0 48 48" width="22" height="22" aria-hidden="true">
    <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z" />
    <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z" />
    <path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z" />
    <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z" />
  </svg>
);
export function Google({ disabled, path, say, label = "Masuk dengan Google" }) {
  const [busy, work] = useState(false);
  return (
    <button
      type="button"
      className="google"
      disabled={disabled || busy}
      onClick={() => {
        work(true);
        login(path).catch(() => {
          work(false);
          say("Log masuk gagal. Semak Internet dan cuba lagi.");
        });
      }}
    >
      <G /> {busy ? "Membuka Google…" : label}
    </button>
  );
}
// E-mel selain Google: taip e-mel, terima kod, taip kod
const sebab = (e, kod) =>
  !navigator.onLine || e?.name === "AuthRetryableFetchError"
    ? "Tiada sambungan. Semak Internet dan cuba lagi."
    : e?.status === 429
      ? "Kod baru sahaja diminta. Tunggu sebentar, kemudian cuba lagi."
      : kod
        ? "Kod itu salah atau sudah tamat tempoh. Semak semula atau minta kod baharu."
        : "Kod tidak dapat dihantar. Semak ejaan e-mel dan cuba lagi.";
export function Emel({ disabled, ke }) {
  const [emel, set] = useState(""),
    [untuk, hantar] = useState(""),
    [kod, isi] = useState(""),
    [busy, work] = useState(false),
    [tunggu, kira] = useState(0),
    [msg, say] = useState("");
  useEffect(() => {
    if (!tunggu) return;
    const t = setTimeout(() => kira(tunggu - 1), 1000);
    return () => clearTimeout(t);
  }, [tunggu]);
  async function minta(e) {
    e?.preventDefault();
    const alamat = emel.trim().toLowerCase();
    work(true);
    say("");
    try {
      await hantarKod(alamat);
      hantar(alamat);
      isi("");
      kira(60);
    } catch (x) {
      say(sebab(x));
    }
    work(false);
  }
  async function masuk(e) {
    e.preventDefault();
    work(true);
    say("");
    try {
      await sahkanKod(untuk, kod);
      ke ? location.replace(ke) : location.reload();
    } catch (x) {
      say(sebab(x, true));
      work(false);
    }
  }
  return (
    <form className="emel" onSubmit={untuk ? masuk : minta}>
      <p className="atau"><span>atau guna Yahoo dan e-mel lain</span></p>
      {untuk ? (
        <>
          <p className="kodke">
            Kod sudah dihantar ke <b>{untuk}</b>. Tidak jumpa? Semak folder Spam.
          </p>
          <label>
            Kod daripada e-mel
            <input
              key="kod"
              className="input kod"
              required
              autoFocus
              inputMode="numeric"
              autoComplete="one-time-code"
              pattern="[0-9]{6,10}"
              title="Taip nombor dalam e-mel itu"
              maxLength="10"
              value={kod}
              onChange={(e) => isi(e.target.value.replace(/\D/g, ""))}
            />
          </label>
          <button className="lime wide" disabled={busy || kod.length < 6}>
            {busy ? "Menyemak…" : "Masuk"}
          </button>
          <div className="kodlain">
            <button type="button" className="link" disabled={busy || !!tunggu} onClick={() => minta()}>
              {tunggu ? "Hantar semula (" + tunggu + ")" : "Hantar semula"}
            </button>
            <button type="button" className="link" disabled={busy} onClick={() => (hantar(""), say(""))}>
              Tukar e-mel
            </button>
          </div>
        </>
      ) : (
        <>
          <label>
            Alamat e-mel kamu
            <input
              key="emel"
              className="input"
              type="email"
              required
              maxLength="120"
              autoComplete="email"
              autoCapitalize="none"
              spellCheck="false"
              placeholder="nama@yahoo.com"
              value={emel}
              onChange={(e) => set(e.target.value)}
            />
          </label>
          <button className="lime wide" disabled={disabled || busy || !emel.trim()}>
            {busy ? "Menghantar…" : "Hantar kod ke e-mel"}
          </button>
          <p className="fine">Yahoo, Outlook, iCloud dan e-mel lain boleh digunakan. Kamu akan menerima kod, jadi tiada kata laluan diperlukan.</p>
        </>
      )}
      <p className="fine" role="status">{msg}</p>
    </form>
  );
}
// Selagi kod e-mel belum dihidupkan: alamat Yahoo boleh dijadikan akaun Google, kemudian butang Google berfungsi dengannya
export const YahooGoogle = () => (
  <details className="silap yahoo">
    <summary>
      <Mail size={20} /> Guna Yahoo atau e‑mel lain
    </summary>
    <div>
      <p>Google memaparkan “tidak ditemui”? Daftarkan alamat Yahoo kamu dengan Google dahulu. Percuma, sekali sahaja, dan kamu tidak perlu membuat Gmail.</p>
      <ol>
        <li>Tekan <b>Daftar e-mel dengan Google</b> di bawah dan isi nama.</li>
        <li>Apabila diminta alamat e-mel, pilih untuk guna <b>e‑mel sedia ada</b>. Taip alamat Yahoo semasa pembelian.</li>
        <li>Buka Yahoo Mail, salin kod daripada Google, kemudian cipta kata laluan.</li>
        <li>Kembali ke sini, tekan <b>Masuk dengan Google</b> dan pilih alamat Yahoo itu.</li>
      </ol>
      <a className="soft wide" href="https://accounts.google.com/SignUpWithoutGmail?hl=ms" target="_blank" rel="noopener noreferrer">
        Daftar e-mel dengan Google <ExternalLink size={18} />
      </a>
    </div>
  </details>
);
export function Profile({ profilAda, adik, anak, semua, gambar, pilihAnak, tambahAnak, padamAnak, account, google, emel, pending, profile, save, install, go, wipe }) {
  const [name, set] = useState(profile.name),
    [pic, select] = useState(profile.pic),
    [message, say] = useState("");
  async function photo(e) {
    const f = e.target.files[0];
    if (!f) return;
    try {
      let img = await createImageBitmap(f),
        s = Math.min(img.width, img.height),
        can = document.createElement("canvas");
      can.width = can.height = 240;
      can
        .getContext("2d")
        .drawImage(
          img,
          (img.width - s) / 2,
          (img.height - s) / 2,
          s,
          s,
          0,
          0,
          240,
          240,
        );
      select(can.toDataURL("image/jpeg", 0.85));
      img.close();
    } catch {
      say("Pilih gambar JPG atau PNG yang lain.");
    }
  }
  return (
    <>
    {account && profilAda && <SenaraiAnak {...{ semua, adik, anak, gambar, pilihAnak, tambahAnak, padamAnak }} />}
    <section className="panel center">
      {account && adik.length > 1 && <h2>Profil {profile.name}</h2>}
      <img src={pic} width="105" className="avatar" alt="Gambar profil kamu" />
      <div className="avatars">
        {[0, 1, 2, 3].map((i) => (
          <button
            aria-label={"Avatar " + (i + 1)}
            key={i}
            aria-pressed={pic === "/a" + i + ".webp"}
            className={pic === "/a" + i + ".webp" ? "chosen" : ""}
            onClick={() => select("/a" + i + ".webp")}
          >
            <img src={"/a" + i + ".webp"} className="avatar" alt="" />
          </button>
        ))}
      </div>
      <label className="soft">
        <Camera />
        Pilih foto
        <input type="file" accept="image/*" hidden onChange={photo} />
      </label>
      <p>Foto disimpan pada peranti ini sahaja.</p>
      <label>
        Nama panggilan
        <input
          className="input"
          maxLength="15"
          value={name}
          onChange={(e) => set(e.target.value)}
        />
      </label>
      <button
        className="primary"
        disabled={!name.trim()}
        onClick={() => save({ name: name.trim(), pic })}
      >
        <Check />
        Simpan profil
      </button>
      <hr />
      <h2>Akaun</h2>
      {account ? (
        <div className="account">
          <b>{account.email}</b>
          <small className="simpan">
            {pending ? <CloudOff size={18} /> : <CircleCheck size={18} />}
            {pending
              ? "Menunggu Internet untuk menyimpan kemajuan"
              : "Kemajuan disimpan dalam akaun"}
          </small>
          <button
            className="soft"
            onClick={async () => {
              if (
                pending &&
                !confirm(
                  "Ada kemajuan yang belum dihantar. Ia kekal pada peranti ini. Log keluar?",
                )
              )
                return;
              await logout();
              location.replace("/");
            }}
          >
            <LogOut />
            Log keluar
          </button>
        </div>
      ) : (
        <>
          {google && (
            <>
              <p>Simpan kemajuan dan sambung belajar pada telefon atau komputer lain.</p>
              <Google path="/profil" say={say} />
            </>
          )}
          {emel ? <Emel /> : google && <YahooGoogle />}
          <p className="fine">
            {enabled && "Tanpa akaun · "}Kemajuan disimpan dalam pelayar ini sahaja.
          </p>
        </>
      )}
      <hr />
      <h2>Bantuan</h2>
      <button className="row" onClick={() => go("panduan")}>
        <Compass />
        <div>
          Panduan
          <br />
          <small>{enabled ? "Cara belajar, akaun dan soalan lazim" : "Cara belajar dan soalan lazim"}</small>
        </div>
        <ChevronRight />
      </button>
      <hr />
      <h2>Pasang JawiZ</h2>
      {install ? (
        <button className="soft" onClick={() => install.prompt()}>
          <Download />
          Pasang aplikasi
        </button>
      ) : (
        <button className="soft" onClick={() => go("panduan", "pasang")}>
          <Download />
          Tunjuk cara memasang
        </button>
      )}
      {account && (
        <>
          <hr />
          <button
            className="soft danger"
            onClick={async () => {
              if (
                !confirm(
                  "Padam akaun " +
                    account.email +
                    " daripada JawiZ? " + (adik.length > 1 ? "Semua " + adik.length + " profil serta bintang, pelekat dan kemajuan mereka" : "Semua bintang, pelekat dan kemajuan") + " dipadam selama-lamanya.",
                )
              )
                return;
              try {
                await removeAccount(account);
                location.replace("/");
              } catch {
                say("Akaun belum dipadam. Semak Internet dan cuba lagi.");
              }
            }}
          >
            <Trash2 />
            Padam akaun & semua rekod
          </button>
        </>
      )}
      {!account && (
        <>
          <hr />
          <button
            className="soft danger"
            onClick={() =>
              confirm(
                "Padam nama, bintang, pelekat dan semua kemajuan " +
                  profile.name +
                  " pada peranti ini? Tindakan ini tidak boleh dibatalkan.",
              ) && wipe()
            }
          >
            <Trash2 />
            Padam kemajuan & mula semula
          </button>
        </>
      )}
      <p role="status">{message}</p>
    </section>
    </>
  );
}
// Google menolak log masuk daripada pelayar di dalam aplikasi lain
const dalamAplikasi = /FBAN|FBAV|Instagram|Barcelona|Threads|TikTok|musical_ly|BytedanceWebview|; wv\)/i.test(navigator.userAgent);
// Halaman pertama: log masuk Google, kemudian nama dan watak. Tanpa akaun hanya jika mod tetamu dibuka.
export function Welcome({ enter, ready, google, emel, account, note, go, naming, step, target, ada }) {
  const [name, set] = useState(account?.nama || ""),
    [i, choose] = useState(1),
    [msg, say] = useState("");
  const valid = !!name.trim() && ready,
    status = (
      <p className="fine" role="status">
        {msg || note}
      </p>
    );
  if (!naming)
    return (
      <div className="welcome">
        <section className="panel center">
          <img className="hello readers" src="/bersama.webp" alt="Dua sahabat membaca buku bersama" />
          <h1>
            <span>Selamat datang ke</span>
            <img className="welcomeBrand" src="/jawiz.webp" alt="JawiZ by Teacher ila" />
          </h1>
          <p>Belajar Jawi dalam 22 bab dengan nota, game dan kuiz.</p>
          {wajibAkaun ? (
            <div className="pilih">
              {dalamAplikasi && (
                <p className="bukaluar">
                  Untuk guna Google, buka halaman ini dalam <b>Chrome</b> atau <b>Safari</b> dahulu. Google tidak membenarkan log masuk dari dalam aplikasi ini.
                </p>
              )}
              <p className="beli">Log masuk dengan e-mel yang <b>sama semasa pembelian</b>.</p>
              <Google disabled={!ready} path={location.pathname} say={say} />
              {emel ? <Emel disabled={!ready} /> : google && <YahooGoogle />}
              <p className="fine">
                {ada
                  ? "Kemajuan kamu pada peranti ini masih ada. Log masuk untuk menyambungnya."
                  : "Kemajuan disimpan dan boleh disambung di mana-mana peranti."}
              </p>
            </div>
          ) : google ? (
            <div className="pilih">
              <Google disabled={!ready} path={location.pathname} say={say} />
              <p className="fine">Kemajuan disimpan dan boleh disambung di mana-mana peranti.</p>
              <button className="soft wide tetamu" onClick={step}>
                Cuba tanpa akaun
              </button>
            </div>
          ) : (
            <div className="pilih">
              <button className="lime wide glowing tetamu" onClick={step}>
                Mula belajar <ArrowRight strokeWidth={3} />
              </button>
            </div>
          )}
          <button className="link" onClick={() => go("panduan")}>
            Lihat cara guna dahulu
          </button>
          <a className="fine privasi" href="/privasi">Dasar privasi</a>
          {status}
        </section>
      </div>
    );
  return (
    <div className="welcome">
      <form
        className="panel center"
        onSubmit={(e) => {
          e.preventDefault();
          if (valid) enter({ name: name.trim(), watak: i });
        }}
      >
        <img className="hello readers" src={i === 2 ? "/pose0.webp" : "/bersama.webp"}
          alt={i === 2 ? "Harimau membaca buku" : "Dua sahabat membaca buku bersama"} />
        {account ? (
          <p className="masuksebagai">
            <CircleCheck size={18} /> {account.email}
          </p>
        ) : (
          <button type="button" className="kembali atas" onClick={() => history.back()}>
            <ArrowLeft strokeWidth={3} /> Kembali
          </button>
        )}
        <h1>Siapa kamu?</h1>
        {target && <p className="tuju">Selepas ini: <b>{target}</b></p>}
        <p>Pilih watak kamu.</p>
        <div className="avatars">
          {[0, 1, 2, 3].map((n) => (
            <button
              type="button"
              className={n === i ? "chosen" : ""}
              aria-pressed={n === i}
              aria-label={"Watak " + (n + 1)}
              key={n}
              onClick={() => choose(n)}
            >
              <img className="avatar" src={"/a" + n + ".webp"} alt="" />
            </button>
          ))}
        </div>
        <label>
          Siapa nama kamu?
          <input
            required
            className="input"
            maxLength="15"
            autoComplete="off"
            value={name}
            onChange={(e) => set(e.target.value)}
            placeholder="Nama panggilan"
            enterKeyHint="go"
          />
        </label>
        <button className="lime wide glowing" disabled={!valid}>
          {name.trim() ? "Jom mula, " + name.trim() + "!" : "Taip nama untuk mula"}
        </button>
        <p className="fine">
          {account
            ? "Nama dan kemajuan disimpan dalam akaun kamu."
            : "Tiada e-mel diperlukan. Nama disimpan pada peranti ini sahaja."}
        </p>
        {account && (
          <button type="button" className="link" onClick={() => logout().then(() => location.replace("/"))}>
            Bukan kamu? Tukar akaun
          </button>
        )}
        {status}
      </form>
    </div>
  );
}
