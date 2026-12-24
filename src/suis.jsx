// Suis muzik dan lagu latar skrin
import React, { useEffect, useSyncExternalStore } from "react";
import { Music2 } from "lucide-react";
import { dengarSuis, henti, mainMuzik, muzikHidup, sentuh, tukarMuzik } from "./muzik";
export const useMuzikHidup = () => useSyncExternalStore(dengarSuis, muzikHidup);
// Lagu mula apabila skrin dibuka dan berhenti apabila keluar. Lagu yang sama tidak diulang dari awal.
export function useMuzik(slug) {
  useEffect(() => {
    if (!slug) return;
    mainMuzik(slug);
    // Pelayar hanya membenarkan bunyi selepas sentuhan pertama
    const acara = ["pointerdown", "pointerup", "keydown"];
    acara.forEach((n) => window.addEventListener(n, sentuh, true));
    return () => {
      acara.forEach((n) => window.removeEventListener(n, sentuh, true));
      henti();
    };
  }, [slug]);
}
export function SuisMuzik({ className = "", teks, selepas }) {
  const hidup = useMuzikHidup();
  return (
    <button
      className={(className + " muzik" + (hidup ? "" : " mati")).trim()}
      aria-pressed={hidup}
      aria-label={hidup ? "Matikan muzik" : "Hidupkan muzik"}
      onClick={() => {
        tukarMuzik(!hidup);
        selepas?.(!hidup);
      }}
    >
      <Music2 aria-hidden="true" />
      {teks && <span aria-hidden="true">Muzik {hidup ? "hidup" : "mati"}</span>}
    </button>
  );
}
