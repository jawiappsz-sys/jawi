// Tahap permainan: Senang, Pertengahan, Susah. Pilihan terakhir setiap game diingati pada peranti ini.
import React, { useState } from "react";
export const TAHAP = [
  ["senang", "Senang"],
  ["pertengahan", "Pertengahan"],
  ["susah", "Susah"],
];
const NOTA = {
  arked: [
    "Perlahan, untuk yang baru belajar",
    "Laju sedikit, soalan biasa",
    "Laju dan mencabar",
  ],
  cari: [
    "3 planet, perkataan pendek",
    "4 planet",
    "6 planet yang hampir serupa",
  ],
  padan: ["3 pasang kad", "5 pasang kad", "7 pasang kad"],
  susun: [
    "Huruf pertama sudah diletak",
    "Susun semua huruf sendiri",
    "Ada 2 huruf tambahan",
  ],
  tekap: [
    "Garisan tebal, semakan longgar",
    "Garisan biasa",
    "Mesti lengkap dan kemas",
  ],
};
const baca = () => {
  try {
    return JSON.parse(localStorage["jawiz.tahap"]) || {};
  } catch {
    return {};
  }
};
export const tahapAkhir = (game) =>
  Math.max(
    -1,
    TAHAP.findIndex(([k]) => k === baca()[game]),
  );
export function simpanTahap(game, i) {
  try {
    localStorage["jawiz.tahap"] = JSON.stringify({
      ...baca(),
      [game]: TAHAP[i][0],
    });
  } catch {}
}
// Satu, dua atau tiga bar: tahap boleh dikenal tanpa membaca
const Bar = ({ n }) => (
  <svg viewBox="0 0 30 26" width="34" height="30" aria-hidden="true">
    {[0, 1, 2].map((i) => (
      <rect
        key={i}
        x={1 + i * 10}
        y={16 - i * 7}
        width="8"
        height={9 + i * 7}
        rx="2.5"
        opacity={i <= n ? 1 : 0.22}
      />
    ))}
  </svg>
);
export function PilihTahap({ game, nama, pilih }) {
  const [akhir] = useState(() => tahapAkhir(game)),
    nota = NOTA[game] || NOTA.arked,
    tanda = akhir < 0 ? 0 : akhir;
  return (
    <div className="tahap" role="group" aria-label="Pilih tahap">
      {nama && <small>{nama}</small>}
      <h2>Pilih tahap</h2>
      {TAHAP.map(([k, t], i) => (
        <button
          key={k}
          className={"tahap-" + k + (i === tanda ? " kinitahap" : "")}
          data-tahap={k}
          onClick={() => {
            simpanTahap(game, i);
            pilih(i);
          }}
        >
          <Bar n={i} />
          <span>
            <b>{t}</b>
            <small>{nota[i]}</small>
          </span>
          {i === tanda && <em>{akhir < 0 ? "Mula di sini" : "Terakhir"}</em>}
        </button>
      ))}
    </div>
  );
}
// Tiga butang sebaris untuk skrin yang tidak perlu berhenti dahulu (Tekap Jawi)
export function SuisTahap({ game, tahap, tukar }) {
  return (
    <div className="suistahap" role="group" aria-label="Tahap">
      {TAHAP.map(([k, t], i) => (
        <button
          key={k}
          data-tahap={k}
          aria-pressed={tahap === i}
          onClick={() => {
            simpanTahap(game, i);
            tukar(i);
          }}
        >
          {t}
        </button>
      ))}
      <small>{NOTA[game][tahap]}</small>
    </div>
  );
}
