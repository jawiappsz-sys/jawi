// Cara menulis 37 huruf Jawi tunggal. Urutan goresan dan kedudukan pada garisan mengikut buku rujukan (halaman "Cara Menulis Huruf Jawi Tunggal dengan Betul").
// Kanvas 600 × 244, garisan pada y = 164. "|" = pensel membelok tajam tanpa diangkat; setiap goresan baharu = pensel diangkat.
export const GARISAN = 164;
// Fon Naskh menurunkan perut lam, ya dan ye di bawah garisan. Dalam jadual Cikgu Ila tiga huruf ini duduk di atas garisan,
// jadi bentuk tunggalnya dinaikkan (nisbah saiz fon). Huruf lain sudah tepat pada garis asas fon.
export const naikHuruf = (aksara) => (["ل", "ي", "ى"].includes(aksara) ? 0.255 : 0);
const BA = ["350 94 357 124 347 146 300 156 262 153 245 137 244 110"],
  HA = ["258 114 268 99 300 107 346 112 | 346 112 304 124 276 148 265 178 279 203 310 209 346 198"],
  DAL = ["306 92 320 118 326 142 312 154 286 157 260 149"],
  RA = ["304 104 316 128 318 152 306 176 286 189 262 185"],
  SIN = ["370 104 380 134 370 154 350 153 342 120 | 342 120 335 149 316 155 300 148 292 124 | 292 124 301 158 289 187 256 203 226 196 213 176 214 152"],
  SAD = ["302 151 328 117 358 101 384 116 386 138 364 153 326 156 300 150 290 126 | 290 126 296 160 284 188 252 203 222 196 209 176 210 152"],
  TO = ["276 150 300 118 328 101 354 116 356 138 334 153 290 157 240 148", "264 48 269 98 275 146"],
  AIN = ["314 95 290 84 268 98 270 122 290 131 326 119 | 326 119 294 136 272 160 268 184 284 205 316 210 350 199"],
  FA = ["357 112 333 120 318 104 326 84 342 80 357 100 363 131 346 148 300 156 258 153 240 136 239 110"],
  QAF = ["341 146 318 155 304 140 308 116 324 106 340 122 348 156 336 186 304 202 270 200 252 180 253 152"],
  KAF = ["358 50 294 80 | 294 80 299 95 322 107 344 134 330 153 290 157 254 152 243 122"],
  NUN = ["326 122 340 156 328 186 296 202 266 196 253 176 255 150"],
  WAU = ["332 142 310 149 296 134 302 113 318 106 332 120 338 148 328 173 306 187 270 184"],
  HE = ["294 92 314 112 323 136 310 155 288 156 274 141 280 116 296 99"],
  YA = ["348 74 332 62 314 76 309 100 328 113 346 124 338 143 306 156 270 153 254 136 256 110"];
const titik1 = (x, y) => [[x, y]],
  titik2 = (x, y) => [[x + 15, y], [x - 15, y]],
  titik3 = (x, y) => [[x + 15, y], [x - 15, y], [x, y - 20]],
  terbalik = (x, y) => [[x + 15, y], [x - 15, y], [x, y + 20]];
// huruf: [nama, goresan, titik, "atas" | "bawah" garisan, cara menulis, fail bunyi]
const senarai = {
  ا: ["Alif", ["298 46 300 100 301 156"], [], "atas", "Tarik satu garis lurus dari atas ke bawah.", "alif"],
  ب: ["Ba", BA, titik1(297, 190), "atas", "Mula di kanan. Turun, jalan ke kiri dan naik sedikit. Letak satu titik di bawah.", "ba"],
  ت: ["Ta", BA, titik2(299, 100), "atas", "Badannya sama seperti ba. Letak dua titik di atas.", "ta"],
  ة: ["Ta marbutah", HE, titik2(298, 62), "atas", "Mula di atas. Turun di kanan, pusing ke kiri dan naik semula. Letak dua titik di atas.", "ta-marbutah"],
  ث: ["Sa", BA, titik3(299, 104), "atas", "Badannya sama seperti ba. Letak tiga titik di atas.", "sa"],
  ج: ["Jim", HA, titik1(312, 168), "bawah", "Mula di kiri dan tarik ke kanan. Patah balik, kemudian lengkungkan perut ke bawah garisan. Letak satu titik di dalam perut.", "jim"],
  چ: ["Ca", HA, terbalik(314, 160), "bawah", "Badannya sama seperti jim. Letak tiga titik di dalam perut.", "ca"],
  ح: ["Ha pedas", HA, [], "bawah", "Badannya sama seperti jim, tetapi tiada titik.", "ha"],
  خ: ["Kha", HA, titik1(302, 70), "bawah", "Badannya sama seperti jim. Letak satu titik di atas.", "kha"],
  د: ["Dal", DAL, [], "atas", "Turun serong ke kanan, kemudian tarik ke kiri di atas garisan.", "dal"],
  ذ: ["Zal", DAL, titik1(300, 62), "atas", "Badannya sama seperti dal. Letak satu titik di atas.", "zal"],
  ر: ["Ra", RA, [], "bawah", "Mula di atas garisan. Turun dan lengkungkan ekor ke kiri di bawah garisan.", "ra"],
  ز: ["Zai", RA, titik1(300, 74), "bawah", "Badannya sama seperti ra. Letak satu titik di atas.", "zai"],
  س: ["Sin", SIN, [], "bawah", "Buat dua gigi dari kanan ke kiri. Kemudian lengkungkan perut di bawah garisan.", "sin"],
  ش: ["Syin", SIN, titik3(338, 92), "bawah", "Badannya sama seperti sin. Letak tiga titik di atas.", "syin"],
  ص: ["Sad", SAD, [], "bawah", "Naik ke kanan, pusing balik ke kiri. Buat satu gigi, kemudian lengkungkan perut di bawah garisan.", "sad"],
  ض: ["Dad", SAD, titik1(340, 66), "bawah", "Badannya sama seperti sad. Letak satu titik di atas.", "dad"],
  ط: ["Ta tebal", TO, [], "atas", "Naik ke kanan, pusing dan tarik ke kiri di atas garisan. Angkat pensel, kemudian tarik tiang dari atas ke bawah.", "ta-tebal"],
  ظ: ["Za", TO, titik1(316, 70), "atas", "Badannya sama seperti ta tebal. Letak satu titik di atas.", "za"],
  ع: ["Ain", AIN, [], "bawah", "Buat kepala kecil dari kanan ke kiri. Patah balik, kemudian lengkungkan perut di bawah garisan.", "ain"],
  غ: ["Ghain", AIN, titik1(292, 56), "bawah", "Badannya sama seperti ain. Letak satu titik di atas.", "ghain"],
  ڠ: ["Nga", AIN, titik3(292, 60), "bawah", "Badannya sama seperti ain. Letak tiga titik di atas.", "nga"],
  ف: ["Fa", FA, titik1(339, 50), "atas", "Pusingkan kepala dahulu. Turun, jalan ke kiri di atas garisan dan naik sedikit. Letak satu titik di atas.", "fa"],
  ڤ: ["Pa", FA, titik3(339, 54), "atas", "Badannya sama seperti fa. Letak tiga titik di atas.", "pa"],
  ق: ["Qaf", QAF, titik2(322, 78), "bawah", "Pusingkan kepala dahulu. Turun dan lengkungkan perut di bawah garisan. Letak dua titik di atas.", "qaf"],
  ک: ["Kaf", KAF, [], "atas", "Tarik serong dari kanan ke kiri. Belok turun, kemudian jalan ke kiri di atas garisan.", "kaf"],
  ݢ: ["Ga", KAF, titik1(304, 46), "atas", "Badannya sama seperti kaf. Letak satu titik di atas.", "ga"],
  ل: ["Lam", ["334 46 337 90 337 128 326 150 300 157 272 150 261 130 263 110"], [], "atas", "Tarik tiang dari atas ke bawah. Belok ke kiri di atas garisan dan naik sedikit.", "lam"],
  م: ["Mim", ["288 146 300 121 317 110 331 126 325 146 302 151 282 153 | 282 153 277 180 277 218"], [], "bawah", "Pusingkan kepala di atas garisan. Kemudian tarik ekor lurus ke bawah.", "mim"],
  ن: ["Nun", NUN, titik1(294, 110), "bawah", "Mula di kanan. Turun, lengkungkan perut di bawah garisan dan naik di kiri. Letak satu titik di atas.", "nun"],
  و: ["Wau", WAU, [], "bawah", "Pusingkan kepala di atas garisan. Kemudian lengkungkan ekor ke bawah garisan.", "wau"],
  ۏ: ["Va", WAU, titik1(312, 72), "bawah", "Badannya sama seperti wau. Letak satu titik di atas.", "va"],
  ه: ["Ha bulat", HE, [], "atas", "Mula di atas. Turun di kanan, pusing ke kiri dan naik semula sampai bertemu.", "ha"],
  ء: ["Hamzah", ["320 122 304 110 286 119 285 137 301 146 328 142 | 328 142 274 157"], [], "atas", "Lengkungkan kepala kecil ke kiri. Kemudian tarik garis serong ke kiri di atas garisan.", "hamzah"],
  ي: ["Ya", YA, titik2(304, 190), "atas", "Mula di kanan atas. Lengkung ke kiri, pusing ke kanan, kemudian tarik ke kiri di atas garisan. Letak dua titik di bawah.", "ya"],
  ى: ["Ye atau alif maqsurah", YA, [], "atas", "Badannya sama seperti ya, tetapi tiada titik.", "ye"],
  ڽ: ["Nya", NUN, titik3(292, 114), "bawah", "Badannya sama seperti nun. Letak tiga titik di atas.", "nya"],
  لا: ["Lam alif", ["340 48 337 92 314 128 274 156 | 274 156 324 157", "264 66 290 96 312 128 324 157"], [], "atas", "Lam bertemu alif. Tarik lam dari kanan atas ke kiri bawah. Angkat pensel, kemudian tarik alif dari kiri atas.", "lam-alif"],
};
// Lengkung licin melalui semua titik (Catmull-Rom), kemudian disampel setiap 2 unit.
function lengkung(teks) {
  const keluar = [], sudut = []; // sudut: nombor sampel tempat pensel membelok tajam
  for (const bahagian of teks.split("|")) {
    if (keluar.length) sudut.push(keluar.length - 1);
    const n = bahagian.trim().split(/\s+/).map(Number),
      p = Array.from({ length: n.length / 2 }, (_, i) => [n[i * 2], n[i * 2 + 1]]);
    for (let i = 0; i < p.length - 1; i++) {
      const [a, b, c, d] = [p[i - 1] || p[i], p[i], p[i + 1], p[i + 2] || p[i + 1]],
        langkah = Math.max(2, Math.ceil(Math.hypot(c[0] - b[0], c[1] - b[1]) / 2));
      for (let k = 0; k <= langkah; k++) {
        const t = k / langkah,
          q = [0, 1].map((j) => 0.5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t * t + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t ** 3)),
          z = keluar.at(-1);
        if (!z || Math.hypot(q[0] - z[0], q[1] - z[1]) > 0.5) keluar.push(q);
      }
    }
  }
  return [keluar, [...sudut, keluar.length - 1]];
}
export const laluan = (titik) => "M" + titik.map((p) => p.map((v) => v.toFixed(1)).join(" ")).join("L");
export const huruf = Object.fromEntries(
  Object.entries(senarai).map(([aksara, [nama, goresan, titik, garisan, cara, bunyi]]) => {
    const l = goresan.map(lengkung), g = l.map((x) => x[0]);
    return [aksara, { aksara, nama, goresan: g, sudut: l.map((x) => x[1]), d: g.map(laluan), titik, garisan, cara, bunyi }];
  }),
);
export const semua = Object.keys(huruf).filter((x) => x !== "لا"); // 37 huruf
// Senarai huruf bagi lima topik Bab 1
const ikut = (f) => Object.keys(huruf).filter(f);
export const topikHuruf = [
  semua,
  ikut((x) => huruf[x].garisan === "atas"), // 18 huruf dan lam alif
  ikut((x) => huruf[x].garisan === "bawah"), // 19 huruf
  [0, 1, 2, 3].flatMap((n) => semua.filter((x) => huruf[x].titik.length === n)),
  [..."بتثجچحخدذرزسشصضطظعغڠفڤکݢنڽوۏهةيى"],
];
