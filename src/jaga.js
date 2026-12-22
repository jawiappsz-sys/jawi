// Permainan yang sedang berjalan menghidupkan jaga.on supaya markah tidak hilang tanpa pengesahan.
import { useEffect } from "react";
export const jaga = { on: false };
export function useJaga(active) {
  useEffect(() => {
    jaga.on = active;
    return () => (jaga.on = false);
  }, [active]);
}
export const pesan = (detail) =>
  window.dispatchEvent(new CustomEvent("jawiz-pesan", { detail }));
