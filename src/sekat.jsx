import React, { useState } from "react";
import { RefreshCw } from "lucide-react";
import { Emel, Google } from "./profile";
// Akaun yang aksesnya ditutup. Tiada "log keluar" di sini kerana peranti ini perlu terus mengenali akaun yang ditutup.
export function AksesDitutup({ account, emel, semak }) {
  const [msg, say] = useState(""),
    [busy, work] = useState(false);
  return (
    <div className="welcome">
      <section className="panel center">
        <img className="hello readers" src="/pose0.webp" alt="Harimau membaca buku" />
        <h1>Akses belum dibuka</h1>
        <p>
          Akaun <b style={{ overflowWrap: "anywhere" }}>{account.email}</b> belum mempunyai akses JawiZ.
        </p>
        <p>Sudah membeli? Masuk dengan e-mel yang sama semasa pembelian, atau hubungi Teacher Ila dan berikan e-mel ini. Kemajuan kamu masih disimpan.</p>
        <div className="pilih">
          <button
            className="lime wide"
            disabled={busy}
            onClick={async () => {
              work(true);
              say("");
              if (!(await semak())) {
                say("Akses masih belum dibuka.");
                work(false);
              }
            }}
          >
            <RefreshCw strokeWidth={3} /> {busy ? "Menyemak…" : "Semak semula"}
          </button>
          <Google path="/" say={say} label="Guna akaun Google lain" />
          {emel && <Emel ke="/" />}
        </div>
        <a className="link" href="https://teacherila.com/jawiz/">
          Lihat cara dapatkan JawiZ
        </a>
        <p className="fine" role="status">{msg}</p>
      </section>
    </div>
  );
}
