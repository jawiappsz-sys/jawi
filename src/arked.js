// Game bab: satu game untuk setiap bab, mengikut urutan bab 1 hingga 22.
// Fail game di public/g/<slug>/, dibuka dalam bingkai dengan ?bab=N.
// [slug, nama, arahan ringkas]
export const arked = [
  ["gelembung-jawi", "Letus Gelembung", "Bidik gelembung yang betul"],
  ["kilat-jawi", "Rimau Kilat", "Lari laju, pilih gerbang"],
  ["kereta-jawi", "Kereta Api Huruf", "Sambung gerabak huruf"],
  ["pengembaraan-jawi", "Pengembaraan Jawi", "Kembara sejarah tulisan Jawi"],
  ["hujan-jawi", "Hujan Suku Kata", "Tadah suku kata dalam baldi"],
  ["lompat-jawi", "Lompat Jawi", "Lompat ke blok jawapan"],
  ["kebun-jawi", "Kebun Jawi", "Tanam dan jaga kebun"],
  ["tarik-tali-jawi", "Tarik Tali", "Alif atau tanpa alif? Tarik!"],
  ["pancing-jawi", "Pancing Jawi", "Lontar kail, tangkap ikan"],
  ["pinball-jawi", "Pinball Rimau", "Pantulkan bola, jawab soalan"],
  ["menara-jawi", "Menara Imbuhan", "Susun blok dengan kren"],
  ["potong-tali-jawi", "Potong Tali", "Suapkan makanan kepada Rimau"],
  ["irama-jawi", "Irama Dewan", "Ketik not ikut irama"],
  ["turbo-jawi", "Turbo Rimau", "Lumba kereta tiga pusingan"],
  ["labirin-jawi", "Labirin Jawi", "Cari tiga kunci, elak Si Comot"],
  ["terbang-hamzah", "Terbang Hamzah", "Terbang masuk ke gelung"],
  ["kedai-jawi", "Kedai Serba Ada", "Hantar pesanan pelanggan"],
  ["teka-jawi", "Teka Ejaan", "Susun ejaan dalam empat cubaan"],
  ["lastik-jawi", "Lastik Jawi", "Lastik dan runtuhkan kubu"],
  ["angkasa-angka", "Tembak Angka", "Tembak batu angkasa"],
  ["kad-kembar", "Kad Kembar", "Ingat dan cari pasangan"],
  ["bola-jawi", "Bola Rimau", "Golekkan bola ke gerbang"],
];
export const gameBab = (id) => arked[id - 1];
export const arkedNames = Object.fromEntries(arked.map(([k, n]) => [k, n]));
export const isArked = (p) => p in arkedNames;
