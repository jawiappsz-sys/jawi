// Tindakan sekat dan buka semula, dikongsi oleh halaman Akses dan rekod murid
import { sahkan, pesan } from "./bantu.js";
const gagal = (e) => pesan(e.code === "42501" ? "Log masuk sebagai cikgu dahulu di halaman Akses." : "Belum berjaya. Semak Internet dan cuba lagi.");
export async function sekat(ctx, emel) {
  const banyak = emel.length > 1;
  if (!(await sahkan(banyak ? "Sekat " + emel.length + " e-mel?" : "Sekat e-mel ini?", (banyak ? "Akaun ini" : emel[0]) + " tidak lagi boleh menggunakan JawiZ. Rekod kemajuan disimpan dan akses boleh dibuka semula.", "Ya, sekat"))) return false;
  try {
    const r = await ctx.api("sekat", { p_emel: emel });
    pesan([r.disekat ? r.disekat + " e-mel disekat" : r.cikgu ? "" : "E-mel ini memang sudah disekat", r.cikgu ? "E-mel cikgu tidak boleh disekat" : ""].filter(Boolean).join(". "));
    await ctx.semula();
    return true;
  } catch (e) { gagal(e); return false; }
}
export async function bukaSemula(ctx, emel) {
  try { await ctx.api("buka_sekatan", { p_emel: emel }); pesan(emel + " boleh menggunakan JawiZ semula"); await ctx.semula(); } catch (e) { gagal(e); }
}
