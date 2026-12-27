// Alamat mesra: /bab/3-sambung-huruf-jawi/nota/1, /bab/3-.../main/cari-planet, /panduan/belajar
// Kod dalaman kekal { p, id, sub }. Alamat lama (#nota/3/0) masih dibuka dan ditukar.
import { enabled } from "./cloud";
import { book } from "./progress";
import { arked } from "./arked";
import { adaCerita } from "./cerita.jsx";
export const slug = (s) =>
  s
    .normalize("NFKD")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
const single = {
  home: "",
  edu: "bab",
  fun: "permainan",
  pdf: "lembaran",
  video: "video",
  cerita: "cerita",
  hasil: "hasil",
  profil: "profil",
};
const inside = {
  main: "main",
  cari: "main/cari-planet",
  padan: "main/padan-bintang",
  susun: "main/susun-huruf",
  tekap: "main/tekap-jawi",
  kuiz: "kuiz",
  tonton: "video",
  // Game bab: /bab/6-.../main/lompat-jawi
  ...Object.fromEntries(arked.map(([k]) => [k, "main/" + k])),
};
export const guides = ["belajar", ...(enabled ? ["akaun"] : []), "pasang", "soalan"];
// Halaman yang sudah dibuang: pautan lama dibuka di tempat yang paling hampir
const moved = {
  guru: { p: "panduan" },
  "ibu-bapa": { p: "hasil" },
  masuk: { p: "profil" },
  "panduan/murid": { p: "panduan", id: "belajar" },
  "panduan/ibu-bapa": { p: "panduan" },
  "panduan/guru": { p: "panduan" },
};
const flip = (o) => Object.fromEntries(Object.entries(o).map(([a, b]) => [b, a]));
const singles = flip(single),
  insides = flip(inside);
export const chapterSlug = (id) => id + "-" + slug(book[id - 1].title);
export function url(p, id, sub) {
  if (p === "panduan") return "/panduan" + (id ? "/" + id : "");
  if (p === "cerita" && id) return "/cerita/" + id;
  if (p in single) return "/" + single[p];
  const base = "/bab/" + chapterSlug(+id || 1);
  if (p === "nota") return base + "/nota/" + (+(sub || 0) + 1);
  return base + (p === "bab" ? "" : "/" + inside[p]);
}
const lost = { p: "hilang" };
export function parse(path) {
  try {
    path = decodeURIComponent(path);
  } catch {
    return lost;
  }
  const parts = path.split("/").filter(Boolean),
    [a, b, c, d] = parts;
  if (!a || a === "index.html") return { p: "home" };
  if (parts.length === 1 && singles[a]) return { p: singles[a] };
  if (a === "cerita") return parts.length === 2 && adaCerita(b) ? { p: a, id: b } : lost;
  if (a === "guru") return moved.guru;
  if (moved[parts.join("/")]) return moved[parts.join("/")];
  if (a === "panduan")
    return !b ? { p: a } : guides.includes(b) && !c ? { p: a, id: b } : lost;
  if (a !== "bab") return lost;
  const id = /^\d+(-|$)/.test(b) ? parseInt(b) : 0,
    chapter = book[id - 1];
  if (!chapter) return lost;
  if (!c) return { p: "bab", id };
  if (c === "nota") {
    const i = d ? +d - 1 : 0;
    return chapter.sections[i] && parts.length < 5 ? { p: "nota", id, sub: i } : lost;
  }
  const p = insides[parts.slice(2).join("/")];
  return p ? { p, id } : lost;
}
// Pautan lama yang sudah dikongsi: #bab/3, #nota/3/0, #edu
export function legacy(hash) {
  const [p, id, sub] = hash.replace(/^#\/?/, "").split("/");
  if (p in single) return url(p);
  if (p === "guru" || p === "ibu" || p === "masuk") return url(moved[p === "ibu" ? "ibu-bapa" : p].p);
  if (p !== "nota" && p !== "bab" && !(p in inside)) return null;
  if (!book[+id - 1]) return "/bab";
  return url(p, +id, book[+id - 1].sections[+sub] ? +sub : 0);
}
