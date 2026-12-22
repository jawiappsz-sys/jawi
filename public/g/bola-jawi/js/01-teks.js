/* 01 — Semua teks Bahasa Melayu. */
var HB = window.HB = {};

HB.TEKS = {
  ms: {
    tagline: 'Belajar Jawi · bola golek · 4 trek terapung',
    title1: 'Bola', title2: 'Rimau',
    intro: 'Rimau masuk ke dalam bola lutsinar dan bergolek di trek yang terapung di awan. Jangan jatuh dari tepi! Di setiap gerbang ada satu perkataan: golek melalui pintu dengan ejaan Jawi yang betul.',
    f1: 'Condongkan bola dengan anak panah, WASD, atau seret jari di skrin.',
    f2: 'Gerbang soalan: masuk pintu jawapan betul, pintu salah melantunkan bola.',
    f3: 'Kutip biji bunga matahari dan capai garisan penamat secepat mungkin.',
    lv1: 'Mudah', lv1d: 'Huruf dan suku kata',
    lv2: 'Sederhana', lv2d: 'Perkataan harian',
    lv3: 'Mencabar', lv3d: 'Perkataan panjang dan hukum ejaan',
    menuNote: 'Pilih tahap untuk mula dari Trek 1.',
    track: 'Trek', locked: 'Berkunci', best: 'Terbaik',
    tr: [
      { n: 'Taman Biji', f: 'Trek latihan. Laluan lebar, sedikit lantunan. Rasa bagaimana bola bergolek dan berhenti.', g: 'Golek ke bendera penamat dan jawab 2 soalan.' },
      { n: 'Jambatan Ais', f: 'Lantai ais sangat licin: bola susah berhenti! Brek awal dengan menekan arah bertentangan.', g: 'Lalu jambatan sempit dan jawab 3 soalan.' },
      { n: 'Kilang Gear', f: 'Tali sawat menolak bola, kayu penyapu berputar, dan Si Comot meronda. Tunggu masa yang sesuai.', g: 'Elak penyapu dan Si Comot, jawab 3 soalan.' },
      { n: 'Menara Awan', f: 'Naik pelantar bergerak merentas awan. Tunggu pelantar datang, kemudian golek perlahan ke atasnya.', g: 'Tunggang pelantar dan jawab 3 soalan terakhir.' }
    ],
    trackOf: function (i, n) { return 'Trek ' + i + ' daripada ' + n; },
    go: 'Mula bergolek', next: 'Trek seterusnya',
    keys: 'Papan kekunci: <kbd>←</kbd><kbd>↑</kbd><kbd>→</kbd><kbd>↓</kbd> atau <kbd>W</kbd><kbd>A</kbd><kbd>S</kbd><kbd>D</kbd> golek, <kbd>Enter</kbd> mula',
    soundOn: 'Bunyi: hidup', soundOff: 'Bunyi: mati', quit: 'Keluar',
    goalRoll: 'Golek ke gerbang seterusnya!', goalFinish: 'Gerbang selesai! Terus ke bendera penamat.',
    hintDrag: 'Seret jari ke arah mahu bergolek', hintKeys: 'Tekan anak panah untuk bergolek',
    correct: function (e) { return 'Betul! ' + e; }, wrong: function (e) { return 'Belum tepat. ' + e; },
    checkpoint: 'Titik simpan!', tryOther: 'Cuba pintu lain!', bonus: 'Bonus masa', fell: 'Alamak, jatuh! Cuba lagi dari titik simpan.',
    seedT: 'BIJI!', tingT: 'BETUL!', bonkT: 'BONK!', pushT: 'TOLAK!',
    score: 'Markah', firstTry: 'Betul kali pertama', seeds: 'Biji', time: 'Masa',
    recapT: 'Soalan yang anda jawab:',
    winTag: 'Semua trek selesai', winH: 'Rimau tiba di puncak awan!',
    winMsg: function (s) { return s === 3 ? 'Hebat! Hampir semua soalan betul pada percubaan pertama.' : s === 2 ? 'Bagus! Cuba lagi untuk 3 bintang: jawab betul pada percubaan pertama.' : 'Syabas kerana tamat! Main lagi dan baca soalan dengan teliti.'; },
    loseTag: 'Nyawa habis', loseH: 'Bola terjatuh terlalu kerap',
    loseMsg: 'Golek perlahan di tepi trek dan brek awal di lantai ais. Anda boleh cuba lagi dari trek ini.',
    again: 'Main lagi', retry: 'Cuba lagi trek ini', menu: 'Tukar tahap',
    bestOf: function (p) { return 'Markah terbaik tahap ini: ' + p; },
    lvName: { mudah: 'Mudah', sederhana: 'Sederhana', mencabar: 'Mencabar' },
        clear: 'Trek selesai!'
  }
};

HB.lang = 'ms';
HB.T = function (k) { return HB.TEKS[HB.lang][k]; };
HB.setLang = function (l) {
  HB.lang = l;
  document.documentElement.lang = l;
  document.querySelectorAll('[data-t]').forEach(function (el) {
    var v = HB.T(el.getAttribute('data-t'));
    if (typeof v === 'string') el.innerHTML = v;
  });
  if (HB.onLang) HB.onLang();
};
