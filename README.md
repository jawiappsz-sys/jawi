# JawiZ

PWA React + Vite dalam Bahasa Melayu. Gunakan Node 22.12+ dan npm ci, kemudian npm run dev. Bina dengan npm run build. Hanya dist diterbitkan. Push ke `main` menerbitkan sendiri ke Cloudflare Pages dan GitHub Pages (lihat SAMBUNG-CLAUDE.md, "Laman aplikasi dan cara terbit"). Gunakan npm run serve (meniru _redirects Netlify) dan jalankan npm test di terminal kedua dengan Chrome dipasang. Ujian menggunakan konteks pelayar sementara.

## Peta projek untuk Claude

- src/main.jsx: rangka, navigasi, butang kembali (peta `parent`), simpanan dan giliran penyegerakan. src/rute.js: alamat mesra (/bab/3-sambung-huruf-jawi/nota/1) dan penukaran pautan hash lama. src/jaga.js: pengesahan sebelum keluar permainan. src/bantu.jsx: bantuan ? setiap skrin dan jelajah. src/panduan.jsx: halaman panduan. src/poles.css: gaya kemasan, diimport terakhir. src/home.jsx: utama dan senarai. src/chapter.jsx: laluan bab, nota, pilih permainan, tekap, video. src/play.jsx: permainan. src/results.jsx: hasil dan album. src/profile.jsx: selamat datang, log masuk Google, profil dan padam akaun. src/progress.js: kemajuan dan penggabungan rekod. src/cloud.js: Supabase. src/effects.jsx: konfeti, suara, kad besar.
- src/style.css dan src/montaj.css ialah gaya asas. src/glow.css ialah tema malam bercahaya dan mesti diimport terakhir.
- src/awal.json mengandungi Bab 1–11 dan src/akhir.json Bab 12–22. Setiap bab mempunyai sections, pairs dan quiz. Indeks jawapan bermula pada sifar. Kekalkan urutan subbab dan ID apabila mengubah kandungan, kerana kemajuan dan video menggunakan urutan itu.
- Game bab: 22 game berdiri sendiri dalam public/g/<slug>/ (HTML, css/, js/ tanpa langkah binaan), satu game untuk setiap bab. Urutan dalam src/arked.js ialah urutan bab 1 hingga 22. src/arked.jsx memaparkan kad di Fun Games dan halaman Main, dan membuka game dalam iframe `/g/<slug>/?bab=N`. public/g/_kit dikongsi: bank.js dijana oleh arked.mjs daripada src/awal.json dan src/akhir.json; jawi.js memberi soalan dan menghantar mesej `mula`/`tamat`; pentas.js dan pentas.css ialah rangka menu, HUD, bunyi dan keputusan bagi 10 game kanvas. Bintang disimpan dengan kunci slug + nombor bab. Setiap folder game perlu kulit.webp (480×360). X-Frame-Options mesti SAMEORIGIN. sw.js menyimpan /g/ ketika dimainkan sahaja.
- rujukan.md menerangkan sumber dan batas kandungan. Foto halaman pengajaran yang ada tidak meliputi keseluruhan buku. Sila semak dengan guru Jawi.
- public/pdf ialah hasil cetakan. Setiap bab ada 9 atau 10 halaman lembaran kerja dan satu skema. Soalan ada dalam print/isi, ejaan Jawi dalam print/kamus.txt. Lihat print/README.md.
- sw.mjs menjana pekerja perkhidmatan baharu setiap binaan. Aplikasi dan aset boleh digunakan di luar talian selepas pemasangan cache berjaya. PDF disimpan ketika diakses. Video menggunakan sambungan Internet.
- JawiZ memerlukan akaun Google. Mod tetamu ditutup; untuk membukanya semula, letak `tetamu: true` dalam public/config.js. Kemajuan tetamu lama dipindahkan ke akaun yang pertama masuk pada peranti itu. Kemajuan setiap akaun berasingan. Foto tidak dihantar ke Supabase. Markah terbaik disimpan bersama markah terakhir dan bilangan percubaan. Markah penuh kuiz membuka pelekat.

## Google dan Supabase

Ikut SAMBUNG-SUPABASE.md. Tiada mod ibu bapa, guru atau kod kelas. Butang Google muncul sendiri apabila Google dihidupkan dalam Supabase. supabase.sql ialah pangkalan data penuh dan selamat dijalankan semula.

## Dashboard cikgu

Folder dashboard/ ialah laman berasingan (dashboard.teacherila.com) tanpa langkah binaan. Hanya folder itu diterbitkan ke laman tersebut. Tiada log masuk; akses dikawal oleh suis jawiz_dalaman.tetapan. js/app.js: menu dan laluan. js/halaman/: satu fail bagi setiap halaman. js/api.js: panggilan Supabase. js/contoh.js: data rekaan untuk mod contoh (/contoh). css/pc.css: susunan jadual pada PC. Semua laporan datang daripada fungsi jawiz_dash_* dalam supabase-dashboard.sql, yang menolak pelawat apabila suis mati. Selepas mengubah bab atau public/config.js, jalankan npm run dashboard. Pratonton: npm run serve:dashboard. Ujian: npm run test:dashboard semasa pratonton berjalan.

## Muzik

30 lagu di public/g/_muzik/<nama>.m4a, dimainkan oleh src/muzik.js:

- 22 game bab: satu lagu setiap game (nama fail = slug game). 13 gubahan asal (muzik/gubahan.py) dan 9 remix.
- Kuiz: kuiz-1, kuiz-2 dan kuiz-3 bergilir ikut bab. Cari Planet, Padan Bintang, Susun Huruf, Tekap Jawi dan nota: satu lagu setiap satu. Semua 8 ialah remix, dimainkan lebih perlahan daripada game supaya soalan mudah dibaca.
- Remix dibuat daripada 7 lagu milik pemilik (muzik/remix.py; lagu asal tidak disimpan di sini).

src/suis.jsx memaparkan suis Muzik (bar atas game, kuiz, permainan belajar dan nota). Satu pilihan untuk semua skrin, disimpan dalam localStorage "muzik". Butang pembesar suara mematikan semua bunyi. src/muzik.json menyimpan panjang gelung.

Untuk menukar lagu: python3 muzik/gubahan.py <folder> <nama> atau python3 muzik/remix.py <folder lagu asal> <folder> <nama>, kemudian zsh muzik/kemas.sh <folder> (lagu lain dikekalkan). Perlukan numpy, ffmpeg dan afconvert (macOS). Irama Dewan mesti kekal 0.42 saat setiap ketukan. Ujian: npm run test:muzik semasa npm run serve berjalan.

## Ujian

npm run build, npm run serve, kemudian npm test, npm run test:sql (dasar RLS dalam Postgres setempat) dan npm run test:akaun (log masuk Google, luar talian, dua peranti dan padam akaun dengan API tiruan). npm test menjalankan 16 bahagian serentak. Satu bahagian: node check.mjs kembali. Selepas rupa berubah, jalankan npm run gambar untuk menjana semula gambar panduan, kemudian bina sekali lagi.

## Cerita Jawi

Bahagian /cerita: video cerita haiwan (720x900) dengan teks Jawi dan Rumi, satu alamat setiap cerita (/cerita/gajah). Untuk menambah cerita: letak `public/video/cerita-<nama>-<tarikh>.mp4` (bawah 25 MiB), tambah nama dan foldernya dalam `cerita.mjs`, kemudian `node cerita.mjs "<folder projek video>"`. Skrip itu menulis src/cerita.json, gambar kad dan gambar depan video. Uji: `node check-cerita.mjs`.

## Ruang video

Muat naik MP4 atau WebM pengajaran ke baldi jawiz-video melalui papan pemuka. Fail dalam baldi ini boleh dibaca umum. Jangan letak rakaman peribadi anak. Gunakan pautan fail terus HTTPS dalam jadual jawiz_video dengan bab 1 hingga 22, subbab 0 untuk pengenalan atau 1 hingga bilangan topik mengikut urutan. Senarai lengkap dalam topik.json. Muat semula aplikasi untuk melihat perubahan.

Tanpa Supabase, sunting public/video.json dengan kunci seperti "1-0" untuk Bab 1 pengenalan atau "1-2" untuk Bab 1 topik kedua. Nilai ialah URL fail HTTPS atau laluan /video/nama.mp4 dalam public. Bina dan terbitkan semula. Video pengenalan 22 bab sudah dipasang begini; lihat "Video pengajaran" dalam SAMBUNG-CLAUDE.md.
