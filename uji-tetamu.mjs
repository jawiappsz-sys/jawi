// Ujian kandungan memakai mod tetamu supaya tidak perlu log masuk. Laman sebenar mewajibkan akaun (diuji dalam check-akaun.mjs).
export const bukaTetamu = (x) => x.addInitScript(() => { let v; Object.defineProperty(window, "JAWIZ_CONFIG", { configurable: true, get: () => v, set: (n) => (v = { ...n, tetamu: true }) }); });
