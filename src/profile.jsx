import React, { useState } from "react";
import { enabled, login, logout, loginMurid } from "./cloud";
import {
  Camera,
  Check,
  Download,
  GraduationCap,
  Users,
  ChevronRight,
  LogOut,
  Compass,
  Heart,
  ArrowLeft,
  ArrowRight,
  Trash2,
} from "lucide-react";
export function Profile({ account, pending, profile, save, install, go, wipe }) {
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
    <section className="panel center">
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
      <h2>Bantuan & keluarga</h2>
      <div className="stack">
        <button className="row" onClick={() => go("panduan")}>
          <Compass />
          <div>
            Panduan
            <br />
            <small>Cara guna untuk murid, ibu bapa dan guru</small>
          </div>
          <ChevronRight />
        </button>
        <button className="row" onClick={() => go("ibu")}>
          <Heart />
          <div>
            Ruang ibu bapa
            <br />
            <small>Kemajuan anak dan bab yang perlu diulang</small>
          </div>
          <ChevronRight />
        </button>
      </div>
      <hr />
      <h2>Akaun & kelas</h2>
      {account && (
        <div className="account">
          <b>
            {account.jenis === "murid"
              ? account.murid.nama + " · " + account.murid.kelas
              : account.email}
          </b>
          <small>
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
      )}
      <div className="stack">
        {!account && enabled && (
          <button className="row" onClick={() => go("masuk")}>
            <GraduationCap />
            <div>
              Log masuk murid
              <br />
              <small>Guna kod kelas dan PIN daripada cikgu</small>
            </div>
            <ChevronRight />
          </button>
        )}
        {account?.jenis !== "murid" && (
          <button className="row" onClick={() => go("guru")}>
            <Users />
            <div>
              Ruang guru
              <br />
              <small>{enabled ? "Pantau kemajuan setiap murid" : "Contoh paparan untuk satu kelas"}</small>
            </div>
            <ChevronRight />
          </button>
        )}
      </div>
      {!account && enabled && (
        <button
          className="soft wide gap"
          onClick={() =>
            login().catch(() => say("Log masuk gagal. Cuba lagi."))
          }
        >
          Ibu bapa: log masuk dengan Google
        </button>
      )}
      {!account && (
        <p className="fine">
          Tanpa akaun · Kemajuan disimpan dalam pelayar ini sahaja.
        </p>
      )}
      <p role="status">{message}</p>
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
    </section>
  );
}
export function Welcome({ enter, ready, go, role, step, target }) {
  const [name, set] = useState(""),
    [i, choose] = useState(1),
    [msg, say] = useState("");
  const valid = !!name.trim() && ready,
    adult = role === "ibu";
  if (!role)
    return (
      <div className="welcome">
        <section className="panel center">
          <img className="hello readers" src="/bersama.webp" alt="Dua sahabat membaca buku bersama" />
          <h1>
            <span>Selamat datang ke</span>
            <img className="welcomeBrand" src="/jawiz.webp" alt="JawiZ by Teacher ila" />
          </h1>
          <p>Belajar Jawi dalam 22 bab. Siapa yang guna sekarang?</p>
          <div className="pilih">
            <button onClick={() => step("murid")}>
              <img src="/a1.webp" alt="" />
              <span>
                <b>Saya murid</b>
                Pilih watak dan terus belajar
              </span>
              <ArrowRight />
            </button>
            <button onClick={() => step("ibu")}>
              <i>
                <Heart />
              </i>
              <span>
                <b>Saya ibu bapa</b>
                Sediakan untuk anak dan pantau
              </span>
              <ArrowRight />
            </button>
            <button onClick={() => go("panduan", "guru")}>
              <i>
                <GraduationCap />
              </i>
              <span>
                <b>Saya guru</b>
                Cara guna JawiZ di kelas
              </span>
              <ArrowRight />
            </button>
          </div>
          <button className="link" onClick={() => go("panduan")}>
            Lihat cara guna dahulu
          </button>
        </section>
      </div>
    );
  return (
    <div className="welcome">
      <form
        className="panel center"
        onSubmit={(e) => {
          e.preventDefault();
          if (valid) enter({ name: name.trim(), pic: "/a" + i + ".webp" }, role);
        }}
      >
        <img className="hello readers" src={i === 2 ? "/pose0.webp" : "/bersama.webp"}
          alt={i === 2 ? "Harimau membaca buku" : "Dua sahabat membaca buku bersama"} />
        <button type="button" className="kembali atas" onClick={() => history.back()}>
          <ArrowLeft strokeWidth={3} /> Kembali
        </button>
        <h1>{adult ? "Sediakan profil anak" : "Siapa kamu?"}</h1>
        {target && !adult && <p className="tuju">Selepas ini: <b>{target}</b></p>}
        <p>{adult ? "Pilih watak untuk anak." : "Pilih watak kamu."}</p>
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
          {adult ? "Nama panggilan anak" : "Siapa nama kamu?"}
          <input
            required
            className="input"
            maxLength="15"
            autoComplete="off"
            value={name}
            onChange={(e) => set(e.target.value)}
            placeholder={adult ? "Contoh: Aina" : "Nama panggilan"}
            enterKeyHint="go"
          />
        </label>
        <button className="lime wide glowing" disabled={!valid}>
          {adult ? "Simpan & lihat Ruang ibu bapa" : name.trim() ? "Jom mula, " + name.trim() + "!" : "Taip nama untuk mula"}
        </button>
        {enabled ? (
          <>
            <button
              type="button"
              className="soft wide"
              disabled={!ready}
              onClick={() => go("masuk")}
            >
              <GraduationCap /> Saya ada kod kelas
            </button>
            <button
              type="button"
              className="link"
              disabled={!ready}
              onClick={() => {
                if (name.trim())
                  sessionStorage.pending = JSON.stringify({
                    name: name.trim(),
                    pic: "/a" + i + ".webp",
                  });
                login().catch(() => say("Log masuk gagal. Cuba lagi."));
              }}
            >
              Ibu bapa atau guru: Google
            </button>
          </>
        ) : (
          <p className="fine">
            Tiada e-mel diperlukan. Nama disimpan pada peranti ini sahaja.
          </p>
        )}
        {msg}
      </form>
    </div>
  );
}

export function Masuk({ done, go }) {
  const [kod, setKod] = useState(""),
    [nama, setNama] = useState(""),
    [pin, setPin] = useState(""),
    [msg, say] = useState(""),
    [busy, work] = useState(false);
  const valid =
    enabled && kod.length === 6 && nama.trim() && pin.length === 4 && !busy;
  return (
    <form
      className="panel center login"
      onSubmit={async (e) => {
        e.preventDefault();
        if (!valid) return;
        work(true);
        say("");
        try {
          await loginMurid(kod, nama.trim(), pin);
          await done();
        } catch (x) {
          say(
            x.code || x.status || x instanceof TypeError
              ? "Tidak dapat menghubungi kelas. Semak Internet dan cuba lagi."
              : x.message,
          );
          work(false);
        }
      }}
    >
      <img className="hello" src="/pose1.webp" alt="" />
      <h2 className="tight">Masuk ke kelas</h2>
      {!enabled && (
        <p className="ribbon">
          Log masuk kelas belum dibuka. Buat masa ini, belajar tanpa akaun.
        </p>
      )}
      <label>
        Kod kelas
        <input
          className="input codeinput"
          autoCapitalize="characters"
          autoComplete="off"
          placeholder="JAWI23"
          maxLength="6"
          value={kod}
          disabled={!enabled}
          onChange={(e) =>
            setKod(e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, ""))
          }
        />
      </label>
      <label>
        Nama kamu
        <input
          className="input"
          autoComplete="off"
          maxLength="15"
          placeholder="Seperti pada kad"
          value={nama}
          disabled={!enabled}
          onChange={(e) => setNama(e.target.value)}
        />
      </label>
      <label>
        PIN 4 angka
        <input
          className="input codeinput"
          inputMode="numeric"
          autoComplete="off"
          maxLength="4"
          placeholder="••••"
          value={pin}
          disabled={!enabled}
          onChange={(e) => setPin(e.target.value.replace(/\D/g, ""))}
        />
      </label>
      <button className={enabled ? "lime wide" : "soft wide"} disabled={!valid}>
        {busy ? "Membuka kelas…" : "Masuk kelas"}
      </button>
      <p role="alert">{msg}</p>
      <button type="button" className={enabled ? "soft" : "lime wide"} onClick={() => go("home")}>
        Main tanpa akaun
      </button>
    </form>
  );
}
