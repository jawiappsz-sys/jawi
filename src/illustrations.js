// The numbers correspond to the individual transparent illustrations in public/montaj.
export const drawings = {
  pensel: 1,
  pemadam: 2,
  pen: 3,
  singa: 4,
  naga: 5,
  nyamuk: 6,
  buku: 7,
  baju: 8,
  kita: 9,
  tradisi: 10,
  cili: 11,
  sudu: 12,
  susu: 13,
  kera: 14,
  bubur: 15,
  beca: 16,
  jam: 17,
  bot: 18,
  ros: 19,
  kasut: 20,
  laksa: 21,
  tadika: 22,
  kaca: 23,
  jala: 24,
  ayam: 25,
  itik: 26,
  ikan: 27,
  ular: 28,
  pulau: 29,
  kedai: 30,
  laut: 31,
  buih: 32,
  memasak: 33,
  pembaca: 34,
  menyapu: 35,
  harimau: 65,
  cahaya: 37,
  hati: 38,
  dewan: 69,
  lewat: 40,

  kepala: 42,
  buaya: 43,
  buai: 44,
  pai: 45,
  air: 46,
  hadiah: 102,
  "e-mel": 81,
  bas: 49,
  teksi: 50,
  beg: 51,
  komputer: 52,
  kitab: 53,
  pelita: 54,
  mikrofon: 55,
  menara: 56,
  bintang: 57,
  kucing: 58,
  "kuih-muih": 110,
  dedaun: 108,
  "kereta api": 61,
  "kapal terbang": 62,
  "meja makan": 63,
  "jam dinding": 64,
  "buku-buku": 7,
  "kucing-kucing": 58,
  matahari: 76,
  diikat: 47,
  baca: 34,
  masa: 17,
  buah: 41,
  bermain: 9,
  halaman:66, usaha:67, maha:68, jiwang:70, mewah:71, tewas:72,
  bahagia:73, halilintar:74, kamera:75, pentas:77, pantas:78, seorang:79,
  islam:80, duit:82, diet:83, klinik:84, sains:85, sandwic:86, bank:87,
  burger:88, salji:89, sabun:90, kertas:91, sahabat:92, tarikh:93, "tahun 30-an":93, "ke-14":93,
  "20 ogos 2014":93, "8 00 pagi":94, "8 30 malam":94,
  "kura-kura":95, "biri-biri":96, pibg:97, dbp:98, spm:99, pbt:100,
  kelapa:101, adil:103, waktu:104, "kupu-kupu":105, lelabah:106,
  tetikus:107, "sayur-sayuran":109, "gunung-ganang":111, pepohon:112,
  "ringgit malaysia":82,
};
export const art = (n) => "/montaj/obj" + n + ".webp";
export const scene = (n) => "/montaj/bab" + n + ".webp";
export const pickArt = (label) => {
  const str = label
    .toLowerCase()
    .replace(/[.()?!,]/g, " ")
    .trim();
  return (
    drawings[str] ||
    drawings[str.replaceAll("-", "")] ||
    str
      .split(" ")
      .map((a) => drawings[a])
      .find(Boolean)
  );
};
export const propsByChapter = [
  [1, 2, 3],
  [4, 6, 5],
  [8, 7],
  [10, 9],
  [11, 12, 13, 14, 16],
  [17, 18, 19],
  [20, 21, 22],
  [23, 24, 17],
  [25, 26, 27, 28],
  [29, 30, 31, 32],
  [33, 34, 35],
  [36, 37, 38],
  [39, 40],
  [41, 42],
  [43, 44, 45],
  [46, 47, 48],
  [49, 50, 51, 52],
  [53, 47, 54],
  [55, 56],
  [57],
  [58, 59, 60],
  [61, 62, 63, 64],
];
// Short oral demonstrations for the pictured scene. Each cue carries its own teaching point.
export const cues = [
  [
    [1, "Alif", "ا", "Tarik pensel dari atas hingga ke garisan."],
    [
      2,
      "Ba",
      "ب",
      "Lengkungkan badan huruf dahulu. Letakkan satu titik di bawah.",
    ],
    [3, "Ta", "ت", "Bentuknya seperti ba. Dua titik ta duduk di atas."],
  ],
  [
    [4, "singa", "ڠ", "Sebut si-nga. Dua huruf ng menghasilkan satu bunyi."],
    [6, "nyamuk", "ڽ", "Dalam nya, bunyi ny diwakili satu huruf Jawi."],
    [
      5,
      "naga",
      "ن",
      "Naga bermula dengan n. Bandingkan dengan ny dalam nyamuk.",
    ],
  ],
  [
    [
      8,
      "baju",
      "باجو",
      "Ba menyambut alif. Selepas alif, mulakan semula dengan jim.",
    ],
    [
      7,
      "buku",
      "بوکو",
      "Wau pertama tidak bersambung dengan kaf di sebelah kirinya.",
    ],
  ],
  [
    [9, "kita", "کيت", "Ingat rupa kata kita. Tiada alif di hujung."],
    [
      7,
      "Ini buku kita.",
      "اين بوکو کيت.",
      "Cari kita di hujung ayat, di sebelah kiri.",
    ],
  ],
  [
    [11, "ci-li", "چيلي", "Ya memberi bunyi i dalam kedua-dua suku kata."],
    [
      12,
      "su-du",
      "سودو",
      "Sebut su, kemudian du. Kedua-duanya berakhir dengan wau.",
    ],
    [14, "ke-ra", "کرا", "Bunyi e pepet selepas k tidak ditulis."],
  ],
  [
    [
      17,
      "jam",
      "جم",
      "Bunyi a di tengah tidak ditulis. Mim menutup suku kata ini.",
    ],
    [18, "bot", "بوت", "Bunyi o diwakili wau. Ta menutup suku kata ini."],
    [19, "ros", "روس", "Sebut bunyi s di hujung. Tulis sin sebagai penutup."],
  ],
  [
    [20, "ka-sut", "کاسوت", "K berada di awal ka. Pilih kaf."],
    [21, "lak-sa", "لقسا", "K menutup lak. Gunakan qaf."],
    [
      22,
      "ta-di-ka",
      "تاديکا",
      "Tadika ialah akronim. Alif di hujung dikekalkan.",
    ],
  ],
  [
    [23, "ka-ca", "کاچ", "Ca termasuk dalam KT 12. Tiada alif selepas ca."],
    [24, "ja-la", "جالا", "Lam termasuk dalam KT 5. Kekalkan alif di hujung."],
    [17, "ma-sa", "ماس", "Sin termasuk dalam KT 12. Kita berhenti pada sin."],
  ],
  [
    [25, "a-yam", "ايم", "Bunyi a di hadapan menggunakan alif."],
    [26, "i-tik", "ايتيق", "Mulakan dengan alif dan ya untuk bunyi i."],
    [28, "u-lar", "اولر", "Mulakan dengan alif dan wau untuk bunyi u."],
  ],
  [
    [29, "pu-lau", "ڤولاو", "Sebut lau dalam satu hembusan. Au ialah diftong."],
    [
      31,
      "la-ut",
      "لاءوت",
      "Sebut a dan u berasingan. Selitkan hamzah di antaranya.",
    ],
    [
      32,
      "bu-ih",
      "بوءيه",
      "U dan i berlainan suku kata. Cari hamzah di tengah.",
    ],
  ],
  [
    [33, "memasak", "مماسق", "Kata dasar masak menerima awalan me-."],
    [
      34,
      "pembaca",
      "ڤمباچ",
      "Orang yang membaca ialah pembaca. Cari awalan pem-.",
    ],
    [
      35,
      "menyapu",
      "مڽاڤو",
      "Apabila menerima awalan meN-, s pada sapu berubah menjadi ny.",
    ],
  ],
  [
    [
      36,
      "ha-ri-mau",
      "هريماو",
      "Tiga suku kata. Tiada alif selepas ha yang pertama.",
    ],
    [38, "ha-ti", "هاتي", "Hati ada dua suku kata. Tulis alif selepas ha."],
    [37, "ca-ha-ya", "چهاي", "Tiada alif selepas ca. Alif muncul selepas ha."],
  ],
  [
    [40, "le-wat", "ليوات", "Cari ya, wau dan alif sebelum ta."],
    [39, "de-wan", "ديوان", "Tukar penutup wat kepada nun untuk bunyi wan."],
  ],
  [
    [41, "ke-la-pa", "کلاڤ", "Tepuk tiga kali. Suku kata terakhir ialah pa."],
    [
      42,
      "ke-pa-la",
      "کڤالا",
      "Tukar susunan pa dan la. Kini maksudnya juga berubah!",
    ],
  ],
  [
    [
      43,
      "buaya",
      "بوايا",
      "Alif di hujung membezakan haiwan ini daripada buai.",
    ],
    [44, "buai", "بواي", "Tanpa alif akhir, kita baca buai."],
    [45, "pai", "ڤاي", "Tambah alif di hujung pai untuk membentuk paya."],
  ],
  [
    [
      47,
      "diikat",
      "دأيکت",
      "Awalan di- bertemu ikat. Hamzah duduk di atas alif.",
    ],
    [46, "air", "اءير", "Hamzah setara berada di antara alif dengan ya."],
    [
      48,
      "e-mel",
      "إي-ميل",
      "Perhatikan hamzah di bawah alif pada permulaan kata.",
    ],
  ],
  [
    [49, "bas", "بس", "Bunyi terakhir bas ialah s. Pilih sin."],
    [
      50,
      "teksi",
      "تيکسي",
      "Cari kaf di tengah. K dalam kata pinjaman ini menggunakan kaf.",
    ],
    [52, "komputer", "کومڤوتر", "Kaf ialah huruf pertama bagi komputer."],
  ],
  [
    [53, "kitab", "کتاب", "Baca dari kanan. Kitab berakhir dengan ba."],
    [47, "hadiah", "هديه", "Cari ha bulat di awal dan di hujung hadiah."],
  ],
  [
    [55, "PM", "ڤي.عيم.", "Sebut nama huruf P dan M satu demi satu."],
    [
      56,
      "PETRONAS",
      "ڤيتروناس",
      "Sebut sebagai satu perkataan. Tidak perlu titik pemisah.",
    ],
  ],
  [
    [57, "satu", "١", "Satu bintang. Ini bentuk angka satu."],
    [57, "dua", "٢", "Tambah satu lagi bintang. Sekarang ada dua."],
    [57, "tiga", "٣", "Kira semua bintang dari satu hingga tiga."],
  ],
  [
    [
      58,
      "kucing-kucing",
      "کوچيڠ٢",
      "Tulis kucing sekali dan tambah angka dua untuk pengulangan penuh.",
    ],
    [7, "buku-buku", "بوکو٢", "Angka dua menunjukkan buku disebut dua kali."],
    [
      59,
      "kuih-muih",
      "کوءيه-موءيه",
      "Bunyi kedua berubah. Gunakan tanda sempang.",
    ],
  ],
  [
    [
      61,
      "kereta api",
      "کريتا اڤي",
      "Dua kata membentuk satu nama. Tinggalkan ruang di antaranya.",
    ],
    [62, "kapal terbang", "کاڤل تربڠ", "Kapal dan terbang dieja berasingan."],
    [
      64,
      "jam dinding",
      "جم دينديڠ",
      "Jam dan dinding merujuk kepada satu benda.",
    ],
  ],
];

// Contoh bergambar pada skrin pengenalan. Nombor bab bermula dengan 1.
const visualStories = {
  12: [[67,'usaha','اوسها','Lihat hujung usaha. Alif datang selepas ha.'],[68,'maha','مها','Mim terus bersambung dengan ha. Alif hanya di hujung.'],[30,'pengusaha','ڤڠوسها','Pengusaha juga berakhir dengan bunyi a-ha. Cari alif selepas ha.']],
  13: [[69,'dewan','ديوان','E taling diikuti bunyi wan. Cari wau dan alif.'],[70,'jiwang','جيواڠ','Sebut ji-wang. Apakah huruf selepas alif?'],[71,'mewah','ميواه','Wau dan alif kekal sebelum ha.']],
  14: [[73,'bahagia','بهاݢيا','Lihat ba yang terus bersambung dengan ha.'],[74,'halilintar','هليلينتر','Tepuk empat kali untuk ha-li-lin-tar.'],[75,'kamera','کاميرا','Kamera ialah kata pinjaman. Kekalkan alif selepas kaf.']],
  15: [[77,'pentas','ڤنتس','Pentas ialah tempat persembahan. Pa terus bersambung dengan nun.'],[78,'pantas','ڤانتس','Pantas bermaksud cepat. Cari alif selepas pa.']],
  16: [[79,'seorang','سأورڠ','Hamzah berada di atas alif.'],[82,'duit','دوءيت','Cari hamzah di antara wau dan ya.'],[83,'diet','ديئت','Hamzah berumah di antara ya dan ta.']],
  17: [[84,'klinik','کلينيک','Cari kaf di awal dan akhir klinik.'],[87,'bank','بڠک','Dengar bunyi ng sebelum kaf.'],[86,'sandwic','سندويچ','Bunyi c di hujung ditulis dengan ca.']],
  18: [[89,'salji','ثلجي','Cari tiga titik pada huruf pertama.'],[92,'sahabat','صحابت','Sahabat bermula dengan sad.'],[90,'sabun','سابون','Bunyi s dalam sabun ditulis dengan sin.']],
  19: [[97,'PIBG','ڤي.اءي.بي.جي.','Persatuan Ibu Bapa dan Guru. Sebut empat nama huruf.'],[98,'DBP','دي.بي.ڤي.','Dewan Bahasa dan Pustaka. Mulakan dengan di di kanan.'],[99,'SPM','ايس.ڤي.عيم.','Sijil Pelajaran Malaysia. Cari nama huruf M di kiri.']],
  21: [[95,'kura-kura','کورا٢','Angka dua menggantikan pengulangan penuh.'],[106,'lelabah','للابه','Hanya sebahagian kata diulang.'],[110,'kuih-muih','کوءيه-موءيه','Bunyinya berubah. Letakkan sempang di antara dua bahagian.']]
};
for (const [id,items] of Object.entries(visualStories)) cues[id-1]=items;
