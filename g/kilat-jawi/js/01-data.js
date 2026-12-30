/* Rimau Kilat: bahasa, hero, zona, tingkat, misi, simpanan */

export const TEKS = {
  ms: {
    tag: 'Lari sambil belajar Jawi', intro: 'Lari sepantas kilat, lompati halangan, musnahkan Si Comot, dan masuk gerbang dengan ejaan Jawi yang betul.',
    main: 'Main', hero: 'Pilih hero', tingkat: 'Tahap', bahasa: 'Bahasa', grafik: 'Grafik', tinggi: 'Tinggi', ringan: 'Ringan',
    mudah: 'Mudah', sedang: 'Sederhana', sulit: 'Sukar', mudahT: 'Huruf, suku kata', sedangT: 'Kata harian', sulitT: 'Kata panjang',
    rekor: 'Rekod', koin: 'Syiling', referensi: 'Rujukan reka bentuk', cara: 'Cara main',
    caraT: ['Leret kiri/kanan atau ← → untuk tukar lorong', 'Leret atas / ↑ / ruang untuk lompat, leret bawah / ↓ untuk golek', 'Kutip syiling untuk mengisi meter KILAT, kemudian ketik KILAT (atau E)', 'Gerbang Jawi: lari ke lorong ejaan yang betul', 'Raja Comot muncul setiap 1200 m: ambil bola jawapan betul untuk memukulnya'],
    pasif: 'Kebolehan lari', buka: 'Buka', dipakai: 'Dipakai', pakai: 'Pakai', kurangKoin: 'Syiling belum cukup', tutup: 'Tutup',
    jeda: 'Jeda', lanjut: 'Sambung', ulang: 'Main lagi', menu: 'Menu', suara: 'Bunyi',
    lari: 'LARI!', kilat: 'KILAT', kilatSiap: 'KILAT SEDIA!', benar: 'BETUL!', salah: 'Belum tepat', pengali: 'Pengganda',
    gerbang: 'Gerbang Jawi', larike: 'Lari ke lorong jawapanmu', bos: 'RAJA COMOT DATANG!', bosKalah: 'RAJA COMOT TUMPAS!', bosT: 'Ambil bola jawapan yang betul',
    tumbang: 'Rimau tumbang!', bangkitT: 'Jawab betul untuk bangkit', bangkit: 'BANGKIT!', waktu: 'saat',
    hasil: 'Keputusan larian', skor: 'Skor', jarak: 'Jarak', benarN: 'Soalan betul', musuh: 'Comot musnah', rekorBaru: 'REKOD BAHARU!',
    belajar: 'Catatan belajar', semuaBenar: 'Semua soalan dijawab betul. Hebat!', jawabanBenar: 'jawapan betul',
    misi: 'Misi', selesai: 'Selesai', hadiah: 'ganjaran', zona: ['Lembah Hijau', 'Pantai Senja', 'Kota Dakwat'],
    pegas: 'MELAYANG!', magnet: 'MAGNET', perisai: 'PERISAI', kombo: 'LETUPAN KOMBO!', rekorBendera: 'REKOD',
    geserPetunjuk: 'Leret untuk bergerak', m: 'm', terkunci: 'Berkunci'
  }
};

/* 7 hero Arena Rimau Pro (warna sama), masing-masing satu kemampuan lari */
export const HEROES = {
  pahlawan: { nama: ['Rimau Pahlawan', 'Rimau Pahlawan'], col: '#f08a2c', c2: '#d9534a', harga: 0, ikon: 'sword',
    pasif: ['Kilat lebih lama: 6 detik (biasa 4).', 'Kilat lebih lama: 6 saat (biasa 4).'], aks: 'jubah' },
  pemanah: { nama: ['Rimau Pemanah', 'Rimau Pemanah'], col: '#f2c14e', c2: '#5b8f3a', harga: 0, ikon: 'bow',
    pasif: ['Magnet kuat: 14 detik dan menarik koin dari semua lajur.', 'Magnet kuat: 14 saat dan menarik syiling dari semua lorong.'], aks: 'topi' },
  sihir: { nama: ['Rimau Penyihir', 'Rimau Ahli Sihir'], col: '#7f9fd9', c2: '#2f3f7a', harga: 0, ikon: 'wand',
    pasif: ['Otak kilat: jawaban benar memberi skor ×1,5 dan meter KILAT +50%.', 'Otak kilat: jawapan betul beri skor ×1.5 dan meter KILAT +50%.'], aks: 'topiSihir' },
  perisai: { nama: ['Rimau Perisai', 'Rimau Perisai'], col: '#a3b86c', c2: '#c9a35a', harga: 300, ikon: 'shield',
    pasif: ['Mulai dengan perisai, dan perisai muncul lebih sering.', 'Mula dengan perisai, dan perisai muncul lebih kerap.'], aks: 'tameng' },
  bayang: { nama: ['Rimau Bayangan', 'Rimau Bayang'], col: '#8a78b8', c2: '#3a3150', harga: 600, ikon: 'shadow',
    pasif: ['Lompat ganda: geser atas lagi saat di udara.', 'Lompat berganda: leret atas lagi ketika di udara.'], aks: 'syal' },
  penyembuh: { nama: ['Rimau Penyembuh', 'Rimau Penyembuh'], col: '#f19bb4', c2: '#fff1a8', harga: 600, ikon: 'heal',
    pasif: ['Bisa bangkit 2 kali dalam satu lari.', 'Boleh bangkit 2 kali dalam satu larian.'], aks: 'lingkar' },
  nini: { nama: ['Rimau Nini', 'Rimau Nini'], col: '#f6e2a8', c2: '#f19bb4', harga: 1000, ikon: 'cat',
    pasif: ['Kucing Mochi ikut berlari dan memungut koin di lajur sebelah.', 'Kucing Mochi ikut berlari dan mengutip syiling di lorong sebelah.'], aks: 'telinga' }
};
export const HERO_IDS = ['pahlawan', 'pemanah', 'sihir', 'perisai', 'bayang', 'penyembuh', 'nini'];

/* tiga zona: langit atas/bawah, kabut, lantai jalur A/B, tanah samping, garis lajur, cahaya */
export const ZONA = [
  { langitA: '#2f8fe0', langitB: '#bfe8fa', kabut: '#b2e0f4', jalurA: '#d6a25e', jalurB: '#bf8646', tanah: '#4fa83a', tanah2: '#6fc24a', garis: '#fff6dc', matahari: '#fff3c4', hemi: ['#d8f0ff', '#5d8a3c'], sinar: '#fff1d6', tepi: '#7a5a32' },
  { langitA: '#e8664a', langitB: '#ffcf8a', kabut: '#f5b884', jalurA: '#b9743e', jalurB: '#9c5e30', tanah: '#e8c07a', tanah2: '#f0d09a', garis: '#fff1d0', matahari: '#ffe0a0', hemi: ['#ffd6b0', '#a0703c'], sinar: '#ffd2a0', tepi: '#6e4426' },
  { langitA: '#120d33', langitB: '#4a2a7a', kabut: '#2a1d55', jalurA: '#2a2f48', jalurB: '#232740', tanah: '#1a1838', tanah2: '#262250', garis: '#ff7ac8', matahari: '#ff9ad8', hemi: ['#c0b4ff', '#3a2a60'], sinar: '#c0b0ff', tepi: '#5ef0ff' }
];

/* laju dalam meter sesaat; jarak: ruang kosong antara halangan; pola: jarak larian sebelum halangan sederhana dan sukar muncul */
export const ARAS = window.JAWI.nilai('mudah', 'sedang', 'sulit');
export const TINGKAT = {
  mudah: { lajuAwal: 12, lajuMaks: 19, naik: 0.35, gerbang: 210, lambatSoal: 0.6, jarak: 26, pola: [700, 1e9] },
  sedang: { lajuAwal: 18, lajuMaks: 32, naik: 0.7, gerbang: 310, lambatSoal: 0.7, jarak: 18, pola: [350, 1000] },
  sulit: { lajuAwal: 26, lajuMaks: 50, naik: 1.2, gerbang: 440, lambatSoal: 0.85, jarak: 14, pola: [250, 600] }
};

export const MISI = [
  { id: 'koin', n: 150, hadiah: 60, t: ['Kumpulkan 150 koin', 'Kutip 150 syiling'] },
  { id: 'benar', n: 5, hadiah: 80, t: ['Jawab 5 soal benar', 'Jawab 5 soalan betul'] },
  { id: 'musuh', n: 6, hadiah: 60, t: ['Hancurkan 6 Si Comot', 'Musnahkan 6 Si Comot'] },
  { id: 'jarak', n: 1000, hadiah: 70, t: ['Lari 1000 m', 'Lari 1000 m'] },
  { id: 'kilat', n: 2, hadiah: 50, t: ['Pakai KILAT 2 kali', 'Guna KILAT 2 kali'] },
  { id: 'bos', n: 1, hadiah: 120, t: ['Kalahkan Raja Comot', 'Tumpaskan Raja Comot'] },
  { id: 'lompat', n: 30, hadiah: 40, t: ['Lompat 30 kali', 'Lompat 30 kali'] },
  { id: 'kombo', n: 3, hadiah: 70, t: ['3 jawaban benar beruntun', '3 jawapan betul berturut-turut'] }
];

const KUNCI = 'kilat-jawi-v1';
export function muat() {
  const asal = { rekor: 0, koin: 0, hero: 'pahlawan', punya: ['pahlawan', 'pemanah', 'sihir'], tingkat: 'mudah', bhs: 'ms', suara: true, grafik: 'tinggi', jarakRekor: 0 };
  try { const s = JSON.parse(localStorage.getItem(KUNCI) || '{}'); return Object.assign(asal, s); } catch (e) { return asal; }
}
export function simpan(d) { try { localStorage.setItem(KUNCI, JSON.stringify(d)); } catch (e) { /* mode privat */ } }
