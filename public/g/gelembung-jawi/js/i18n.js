(function (root) {
  'use strict';
  const T = {
    ms: {
      tajuk: 'Letus Gelembung Jawi', sub: 'Baca perkataan Rumi, kemudian tembak gelembung dengan ejaan Jawi yang betul.',
      mula: 'Mula Main', cara: 'Sentuh dan seret untuk membidik, lepas untuk menembak. Gelembung salah menambah baris.',
      peta: 'Pilih Pusingan', skor: 'Skor', soalan: 'Soalan', kombo: 'Kombo', terbaik: 'Terbaik',
      petunjuk: 'Seret untuk membidik, lepas untuk menembak.', petunjukKunci: 'Gerakkan tetikus untuk membidik, klik atau Ruang untuk menembak.',
      ulang: 'Main Semula', seterusnya: 'Pusingan Seterusnya', kePeta: 'Pilih Pusingan', kembali: 'Kembali', bunyiOn: 'Bunyi hidup', bunyiOff: 'Bunyi mati',
      menang: 'Hebat! Pusingan lulus', kalah: 'Gelembung sampai bawah', tahap: 'Pusingan', bintang: 'bintang', pasangbaris: 'Baris baharu', pantulan: 'Pantulan!',
      jatuh: 'Jatuh', berantai: 'Berantai',
      tahapDikunci: 'Dikunci', puji: ['Bagus!', 'Tepat!', 'Hebat!', 'Pintar!']
    }
  };
  root.I18N = { t: (k) => T.ms[k], all: () => T.ms };
})(window);
