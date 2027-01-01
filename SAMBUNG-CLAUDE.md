## Arahan reka bentuk kepada Claude

Mulakan dengan menjalankan aplikasi dan melihat qa/pembuka.png, qa/welcome-new.png, qa/pilih-harimau.png dan qa/hero-new.png. Utamakan perubahan kecil yang boleh dibandingkan pada skrin telefon. Kekalkan fungsi sedia ada dan tunjuk tangkapan sebelum serta selepas untuk setiap aliran yang berubah.

1. **Pembuka dan identiti** — Paparkan logo Puan “JawiZ by Teacher ila” sahaja di tengah langit ungu. Kekalkan garis luar yang mengikuti siluet, warna huruf, wajah dan kredit asal. Jangan tambah petak putih atau taip semula logo. Pastikan bar muatan ringkas, hormati tetapan kurang gerakan dan jangan panjangkan masa menunggu.
2. **Pilih watak** — Dua sahabat membaca bersama pada paparan awal. Apabila anak memilih harimau, tunjukkan harimau membaca buku. Kekalkan nama yang ditaip semasa menukar watak. Uji papan kekunci telefon supaya medan nama dan “Jom mula!” mudah dicapai. Apabila kembali, sapa anak dengan nama yang disimpan.
3. **Beranda** — Jadikan “Sambung belajar” tindakan yang paling jelas. Uji nama 15 aksara pada lebar 320 px, elak menutup wajah pembaca. Berikan setiap butang ruang sentuh sekurang-kurangnya 44 px. Kekalkan pilihan avatar, bunyi dan kemajuan selepas muat semula.
4. **Baca dan bermain** — Bandingkan pentas dan pantas dalam Bab 15. Cuba sorot alif pada perkataan penuh tanpa memutuskan sambungan Jawi. Beri satu petunjuk jika anak tersilap. Biarkan anak cuba semula sebelum jawapan ditunjukkan. Semak tarikh Bab 20, angka dua dan sempang Bab 21. Pastikan ilustrasi sepadan dengan contoh dan elak animasi yang mengganggu bacaan.
5. **Navigasi** — Uji Kembali dari nota, kad besar, kuiz dan hasil. Pulihkan bab, topik, penapis dan kedudukan skrol. Pastikan bar tetap tidak menutup teks terakhir atau butang. Semak pada lebar 320, 360, 430, 768 dan 1280 px.
6. **Cetakan dan serahan** — Kekalkan latihan A4 hitam putih serta skema berasingan. Uji satu PDF bab dan keseluruhan koleksi. Jalankan npm test, node check-opening.mjs, node verify-art.mjs dan node check-cards.mjs pada binaan terkini. Laporkan apa yang berubah, hasil ujian dan perkara yang masih memerlukan semakan guru. Jangan sertakan bahan rujukan dalam laman awam.

# Sambung JawiZ

Gunakan projek React/Vite dalam folder jawiz. Laman https://jawiz.netlify.app. Semua ilustrasi baharu telah dimasukkan terus dalam aplikasi. Jangan bina semula dari kosong. Pengguna mahu Claude mengemas aliran navigasi dan pengalaman belajar. Kekalkan tema ungu dan hijau muda, Bahasa Melayu Malaysia, tulisan Jawi kanan ke kiri dan paparan telefon.

## Edisi ilustrasi, 22 Disember
Versi asas ialah revisi Claude dengan aset produksi index-CTGtN1UX.js. Kekalkan aliran akaun dan kemajuan sedia ada. Fail public/config.js masih kosong untuk mod tetamu. Ujian akaun menggunakan pangkalan data setempat sahaja.

- Lihat qa/baru.png dan qa/welcome-new.png. Gambar 3D baharu bernombor 65 hingga 112. Imej asal dalam art/baru. Jalankan node baru.mjs selepas skrip aset lama jika perlu menjana semula. Logo asal ialah logo.jpeg. Avatar 0 dan 3 menggunakan lelaki.webp, avatar lain mengekalkan hero.webp. Kedua-dua pembaca ada dalam bersama.webp.
- 13 topik ditambah di hujung bab supaya indeks lama kekal. Semak 127 topik dalam src/awal.json dan src/akhir.json. Lihat visualStories di src/illustrations.js dan src/montaj.jsx untuk kad Remotion. Bab 22 tidak mempunyai foto halaman baharu.
- PDF A4 dalam public/pdf (210 halaman, 22 bab, dijana oleh print/buat.mjs). Untuk ubah soalan lihat print/README.md. Kekalkan latihan dan skema berasingan. Uji dengan node check-cards.mjs dan node verify-art.mjs semasa pelayan pratonton berjalan pada port 4612.
- Untuk terbitan manual, gunakan folder Netlify dalam pakej. Selepas perubahan kod, bina dan gunakan dist terkini. Jangan terbitkan sumber, bahan rujukan atau folder uikit yang mengandungi tangkapan versi terdahulu.

## Mula di sini

- npm ci kemudian npm run dev. Pilih Nota Interaktif → Bab 1 → Teroka topik. Cuba Bab 5 dan 6 topik 2 untuk Teknik Hari Hujan dan Bab 20 untuk angka. Untuk ujian produksi, npm run build, npx vite preview --port 4612 dan npm test dalam terminal berasingan.
- src/main.jsx mengurus laluan hash, butang kembali, kemajuan dan komponen Chapter. src/montaj.jsx mengandungi Story untuk pembuka bab, Montage untuk nota dan Demo untuk Remotion Player. src/pencil.jsx menggunakan Three.js dan SVG untuk goresan alif, ba, ta, sa, ra dan zai. Gerakan dimainkan dalam aplikasi tanpa MP4. src/montaj.css mengawal rupa.
- src/illustrations.js memetakan gambar, contoh dan petunjuk. public/montaj berisi bab1–22.webp dan obj1–112.webp. Bab 23 dan 24 ialah dua gambar bonus, bukan bab tambahan. Lihat Montaj.png. art/montaj mengandungi imej induk dan png/montaj ialah potongan PNG. node cut.mjs menjana semula aset baharu.
- Keutamaan seterusnya ialah memudahkan pilihan topik selepas pembuka bab, menyelaraskan butang kembali, menguji semula pilihan kad dan menambah demonstrasi goresan lain jika diminta. Kekalkan mod kurang gerakan. Data pelajaran dalam src/awal.json dan src/akhir.json. Semak ejaan dengan guru Jawi, khususnya Bab 12–22 yang tidak mempunyai foto lengkap.
- Google/Supabase belum disambung. Lihat README.md dan supabase.sql. Untuk Netlify, gunakan projek jawiz sedia ada dan terbitkan hanya dist selepas ujian. Jangan muat naik fail .env atau foto profil.


## Kemas kini Claude, 21 Disember 2026

Siap: laluan bab Baca → Main → Kuiz → Pelekat, butang kembali selaras, uji ingatan kekal apabila kad bertukar, kad contoh boleh dibesarkan, semakan tekap, misi harian, tema bercahaya, ruang guru, log masuk murid dan giliran penyegerakan. Belum: projek Supabase sebenar, video pengajaran, semakan ejaan oleh guru Jawi.

### Fail logo
art/baru/logo.jpeg ialah fail asal pengguna. art/baru/logo-alpha.png ialah versi lutsinar untuk skrin. Jalankan node logo.mjs untuk membina semula public/jawiz.webp dan ikon 192 serta 512. Lembaran kerja menggunakan cetakan kelabu di atas kertas putih.

## Laman aplikasi dan cara terbit (24 Disember 2026)

- **Domain teacherila.com** dibeli di Spaceship; nameserver dan DNS diurus dalam akaun Cloudflare JawiZ. teacherila.com = portfolio dan landing page di /jawiz/ (projek `jawiz`), jawiz7495.teacherila.com = aplikasi (projek `jawi`), dashboard.teacherila.com = dashboard (projek `jawiz-dashboard`). Produk baharu: projek Pages baharu → Custom domains → <nama>.teacherila.com; rekod DNS dibuat sendiri.
- **jawiz7495.teacherila.com** (sejak 29 Disember 2026; alamat lama jawiz.teacherila.com membawa pelawat ke sini melalui skrip dalam `cloudflare.mjs`, jadi JANGAN buang domain lama daripada projek; jawi-7zt.pages.dev kekal berfungsi; Cloudflare Pages, projek `jawi`) ialah alamat jangka panjang. Setiap push ke `main` dibina sendiri di Cloudflare: perintah `npm run build:cloudflare`, folder `dist`, cabang lain tidak dibina. `cloudflare.mjs` menulis `_redirects` khas. Rekod tetamu disimpan dalam pelayar mengikut alamat, jadi tidak berpindah sendiri dari alamat lama; rekod murid yang log masuk Google berpindah.
- **jawizteacherila.netlify.app** hanya meneruskan alamat (`netlify/jawizteacherila/_redirects`) ke cabang `gh-pages`, yang dibina oleh `.github/workflows/terbit.yml` pada setiap push. JANGAN matikan GitHub Pages selagi alamat ini digunakan. Kemas kini muncul selepas beberapa minit (simpanan GitHub kira-kira 10 minit).
- Netlify memotong 15 kredit bagi setiap penerbitan. Jangan muat naik ke Netlify dan jangan ubah `netlify.toml` atau `netlify/jawizteacherila` tanpa perlu; push lain dilangkau oleh `ignore`.
- Log masuk Google kekal pada kedua-dua alamat, jadi `public/config.js` MESTI kekal bersambung Supabase.
- **dashboard.teacherila.com** (juga jawiz-dashboard.pages.dev; Cloudflare Pages, projek `jawiz-dashboard`) ialah dashboard cikgu. Push ke `main` menerbitkannya: perintah `node cloudflare.mjs dashboard`, folder `dist-dashboard`. Halaman dashboard baharu mesti ditambah dalam senarai laluan `cloudflare.mjs`. jawiz-dashboard.netlify.app ialah salinan lama; datanya sama, tetapi fail tidak lagi dikemas kini.
- **teacherila.com** ialah portfolio Nur Azilah Kamarullah (`portfolio/index.html`, satu fail). **teacherila.com/jawiz/** ialah landing page jualan (kedua-duanya projek `jawiz`, perintah `node cloudflare.mjs landing`, folder `dist-landing`). Salinannya di /info/ aplikasi disalin ke `dist/info` oleh `cloudflare.mjs` dan dikecualikan daripada pekerja perkhidmatan (`sw.mjs`). Sumber dalam `landing/` (HTML, css/, js/ tanpa binaan), diterbitkan oleh push ke `main`. Harga dan pautan bayaran diisi dalam `landing/js/config.js`; selagi kosong, halaman memaparkan "Harga akan diumumkan" dan butang membuka aplikasi. Bilangan bab, topik, soalan dan halaman ditulis terus dalam `landing/index.html`, jadi kemas kini apabila kandungan berubah.
- Selepas menukar `supabase-dashboard.sql`, jalankan bahagian yang berubah dalam SQL Editor Supabase; push tidak mengubah pangkalan data.
- **jawiz.netlify.app** tidak lagi mempunyai log masuk Google dan tidak perlu diubah lagi. Jika terpaksa diterbitkan semula: `npm run build && node tanpa-login.mjs <folder baharu>`, kemudian terbitkan folder itu sahaja. Jangan terbitkan `dist` terus ke sana, kerana log masuk akan muncul semula.
- Petunjuk akaun dalam panduan dan Profil hilang sendiri apabila `config.js` kosong (`enabled` dalam `src/cloud.js`).

## Video pengajaran (24 Disember 2026)

Satu video bagi setiap bab (22 video, suara Cikgu Ila), dimainkan pada `/bab/<n>/video`. Arahan lama "jangan tambah video pengajaran dahulu" tidak lagi terpakai: pengguna meminta video dipasang, tanpa kad bank, jadi R2 tidak digunakan.

- Fail: `public/video/bab<n>-<tarikh>.mp4` (720x1280, had Cloudflare Pages 25 MiB setiap fail) dan gambar depan `public/poster/bab<n>.jpg`. Senarai alamat: `public/video.json`, kunci `"<bab>-0"`, alamat penuh jawi-7zt.pages.dev supaya jawizteacherila.netlify.app memakai video yang sama tanpa kredit Netlify.
- `functions/video/[nama].js` menghantar video sepotong demi sepotong (206). Tanpa kod ini iPhone boleh gagal memainkan video, kerana fail biasa Pages selalu membalas 200. Saiz fail dibaca daripada `video-saiz.json`, yang ditulis oleh `cloudflare.mjs`.
- `dist/_routes.json` mengehadkan kod itu kepada `/video/*` sahaja. Pelan percuma: 100,000 permintaan sehari. Jika habis, hanya video terjejas sehingga jatah diset semula.
- Video tidak disimpan oleh sw.js dan tidak disalin ke gh-pages (`terbit.mjs`).
- Menukar video: guna nama fail bertarikh baharu, ubah `public/video.json`, padam fail lama. Jangan guna semula nama lama, pelayar menyimpannya setahun.
- Uji: `npm run test:video` (selepas `npm run build:cloudflare`), `URL=https://jawi-7zt.pages.dev ASAL=public/video npm run test:video` untuk laman sebenar, dan `node check-video-skrin.mjs 1,2,3` untuk pelayar.
- Uji papan menulis 37 huruf (Bab 1): `npm run test:tulis` dengan `node layan.mjs dist 4612` menyala, atau `URL=https://jawiz7495.teacherila.com npm run test:tulis`.

## Tahap permainan dan sebutan (30 Disember 2026)

- Setiap permainan bermula dengan pilihan **Senang, Pertengahan, Susah** (`src/tahap.jsx`). Pilihan terakhir setiap game diingati dalam `localStorage["jawiz.tahap"]`. Kuiz tidak bertahap. Rekod bintang masih satu untuk setiap game, bukan satu untuk setiap tahap.
- 22 game bab menerima `?bab=…&aras=senang|pertengahan|susah`. Dalam game, guna `JAWI.nilai(senang, pertengahan, susah)`, `JAWI.laju` dan `JAWI.namaAras` (`public/g/_kit/jawi.js`). Jangan tambah pilihan tahap lain dalam menu game.
- Sebutan: `public/suku/` mengandungi 611 rakaman suku kata dan perkataan, senarainya `src/suku.json`; nama huruf di `public/huruf/`. Suara peranti hanya digunakan jika tiada rakaman. Jika merakam semula "ca" atau "co", tulis "Cha" dan "Choh" pada penjana suara; tulisan "Ca" keluar sebagai "ka".
- Uji semasa `npm run serve` berjalan: `npm run test:tahap` (22 game × 3 tahap, sampai habis, kelajuan, dan permainan belajar dalam 22 bab).

## Profil adik-beradik dalam satu akaun (1 Januari 2027)

Satu e-mel boleh mempunyai sehingga lima profil (`HAD_ANAK` dalam `src/progress.js`). Profil pertama memakai kunci asal dalam `jawiz_progress`, jadi rekod lama tidak dipindahkan. Profil lain memakai awalan `k2.` hingga `k99.`; nombor profil yang dipadam tidak digunakan semula dan ditanda `{hapus}` supaya peranti lama tidak menghidupkannya semula. `jawiz_sejarah.anak` menyimpan nombor profil.

- Butang "Tambah profil" muncul sendiri hanya selepas `supabase-profil-20270101.sql` dijalankan dalam SQL Editor (`profilSedia` dalam `src/cloud.js`).
- Halaman murid tidak memakai perkataan "anak" (disemak oleh `check.mjs`). Dashboard memaparkan setiap profil sebagai seorang murid: `/murid/<id>?anak=2`.
- Uji: `npm run test:anak`, `npm run test:sql`, `npm run test:dashboard`.
- Saiz skrin: penyesuaian telefon kecil, telefon baring, tablet dan komputer ada dalam `src/skrin.css` (dimuat paling akhir). Uji 13 saiz × 29 halaman dengan `npm run test:skrin`; `GAMBAR=folder` menyimpan tangkapan skrin.
