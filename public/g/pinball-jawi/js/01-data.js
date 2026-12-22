/* Pinball Rimau: pengaturan tersimpan + teks Bahasa Melayu */

const KUNCI = 'pinball-jawi-v1';
const awal = { bhs: 'ms', level: 'mudah', suara: true, rekor: 0, bintang: 0 };
function muat() { try { return Object.assign({}, awal, JSON.parse(localStorage.getItem(KUNCI) || '{}')); } catch (e) { return Object.assign({}, awal); } }
export const SET = typeof localStorage !== 'undefined' ? muat() : Object.assign({}, awal);
export function simpan() { try { localStorage.setItem(KUNCI, JSON.stringify(SET)); } catch (e) { /* mode privat */ } }

export const TEKS = {
  ms: {
    sub: 'Meja Huruf Jawi', main: 'Main', atur: 'Tetapan', bantuan: 'Cara main', menu: 'Menu',
    level: 'Tahap soalan', mudah: 'Mudah', sedang: 'Sederhana', sulit: 'Sukar', bahasa: 'Bahasa', suara: 'Bunyi', nyala: 'Hidup', mati: 'Senyap',
    levelKet: { mudah: 'Huruf dan suku kata', sedang: 'Perkataan harian', sulit: 'Perkataan panjang dan hukum ejaan' },
    rekor: 'Rekod', jeda: 'Jeda', teruskan: 'Sambung', ulangi: 'Main lagi', keluar: 'Keluar ke menu', hasil: 'Permainan Tamat',
    skor: 'Markah', benar: 'Betul', salah: 'Salah', streak: 'Berturut terbaik', bola: 'Bola', rekorBaru: 'Rekod baharu!',
    tembakan: ['Orbit kiri', 'Ramp kiri', 'Ramp kanan', 'Orbit kanan'],
    soalLabel: 'Soalan', jawabDi: 'Tembak ejaan yang betul',
    tarikHint: 'Tahan lalu lepas untuk melancarkan bola', goyang: 'Goncang',
    kontrol: 'Flipper kiri: Z / Shift kiri / ←   ·   Flipper kanan: / / Shift kanan / →   ·   Plunger: Space / ↓ (tahan, lepas)   ·   Goncang meja: N   ·   Jeda: P / Esc',
    kontrolHP: 'Ketik sisi kiri / kanan skrin untuk flipper. Tahan butang plunger kemudian lepas untuk melancarkan bola.',
    bantuanIsi: [
      'Tarik plunger dan lancarkan bola. Masuk lorong atas yang menyala sejurus selepas dilancar = Skill Shot.',
      'Perkataan Rumi muncul di skrin atas. Empat sasaran menyala dengan ejaan Jawi: orbit kiri, ramp kiri, ramp kanan, orbit kanan.',
      'Tembak bola ke ejaan Jawi yang betul. Betul berturut-turut menggandakan mata. Lima betul berturut = bola ekstra.',
      'Jatuhkan 3 drop target untuk membuka Kotak Rimau. Kunci 2 bola di situ untuk Multiball: setiap jawapan betul jadi Jackpot.',
      'Tiga lorong atas menyala semua = bonus berganda. Tekan flipper untuk mengalih lampu lorong.',
      'Kickback di outlane kiri menyelamatkan bola sekali. Menyala semula selepas 3 jawapan betul berturut. Jangan goncang meja terlalu kuat: TILT!'
    ],
    pesanBintang: ['Cuba lagi, bidik perlahan-lahan dari flipper.', 'Bagus! Teruskan latih bidikan ramp.', 'Hebat! Hampir sempurna.', 'Luar biasa! Juara Meja Huruf Jawi.'],
    dmd: {
      bola: 'BOLA', tarik: 'TARIK PLUNGER', skill: 'SKILL SHOT', bonusX: 'BONUS', kotakBuka: 'KOTAK RIMAU DIBUKA', tembakKotak: 'TEMBAK KE TENGAH',
      kickback: 'KICKBACK', kickbackNyala: 'KICKBACK HIDUP', kombo: 'KOMBO', benar: 'BETUL', jackpot: 'JACKPOT', salah: 'SALAH',
      ekstra: 'BOLA EKSTRA', ekstraMain: 'MAIN LAGI', terkunci: 'BOLA DIKUNCI', satuLagi: 'SATU LAGI = MULTIBALL', multiball: 'MULTIBALL',
      jackpotSoal: 'JAWAPAN BETUL = JACKPOT', simpan: 'BOLA DISELAMATKAN', bonus: 'BONUS', tilt: 'TILT', awas: 'AWAS', soal: 'SOALAN', selesai: 'GAME OVER',
      demo: 'PINBALL RIMAU', demo2: 'TEKAN MAIN'
    }
  }
};
export const t = () => TEKS[SET.bhs] || TEKS.id;
