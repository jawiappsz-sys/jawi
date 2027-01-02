# JawiZ dan Supabase

Pangkalan data, alamat laman dan `public/config.js` sudah disediakan. Tinggal menghidupkan Google.

## Hidupkan log masuk Google

1. Buka console.cloud.google.com, bina projek **JawiZ**.
2. **Google Auth Platform → Get started**: nama aplikasi JawiZ, e-mel sokongan, pilih **External**.
3. **Audience → Publish app**, supaya semua orang boleh masuk dan bukan penguji sahaja.
4. **Clients → Create client → Web application**
   - Authorized JavaScript origins: `https://jawizteacherila.netlify.app`, `https://jawi-7zt.pages.dev` `https://jawiz.teacherila.com` dan `https://jawiz7495.teacherila.com`
   - Authorized redirect URIs: `https://malnzuyyhsarhwtbozqd.supabase.co/auth/v1/callback`
5. Supabase → **Authentication → Sign In / Providers → Google**: hidupkan, tampal Client ID dan Client Secret, **Save**.

Butang "Masuk dengan Google" muncul sendiri di JawiZ. Tidak perlu terbitkan semula.

## Log masuk dengan e-mel selain Gmail

**Sudah dihidupkan pada 2 Januari 2027.** Kod dihantar oleh Resend (pelan percuma: 100 e-mel sehari, 3,000 sebulan) daripada `jawiz@teacherila.com`. Rekod DNS `resend._domainkey`, `send`, `rsend` dan `_dmarc` berada di Cloudflare; jangan padam. Templat e-mel: `emel-kod.html`, dipakai untuk **Confirm sign up** dan **Magic link or OTP**. Had: 60 e-mel sejam, 60 saat bagi setiap murid.

Murid menaip e-mel, menerima kod 6 digit dan masuk tanpa kata laluan. Ruang e-mel muncul sendiri di JawiZ apabila Email dihidupkan, jadi buat ikut turutan ini:

1. **Authentication → Emails → SMTP Settings**: hidupkan custom SMTP dahulu. Penghantar asal Supabase hanya menghantar kepada ahli projek.
2. **Emails → Templates**: dalam **Confirm signup** dan **Magic Link**, paparkan `{{ .Token }}`. Tanpanya murid menerima pautan, bukan kod.
3. **Sign In / Providers → Email**: hidupkan, tetapkan Email OTP Length kepada 6. Biarkan **Confirm email** hidup.
4. **Rate Limits**: naikkan had e-mel sejam (asalnya 30).

Selagi Email belum dihidupkan, halaman pertama menunjukkan panel **Guna Yahoo atau e-mel lain**: murid mendaftarkan alamat Yahoo sebagai akaun Google, kemudian masuk dengan butang Google. Panel itu hilang sendiri apabila Email dihidupkan.

Sesi kata laluan ditolak oleh `jawiz_dalaman.sesi_sah()` kerana JawiZ tidak menggunakan kata laluan.

## Apa yang disimpan

| Jadual | Isi |
| --- | --- |
| `jawiz_peserta` | Nama panggilan, watak, tarikh daftar, kali terakhir aktif |
| `jawiz_progress` | Keadaan terkini: topik dibaca, bintang, markah, misi harian |
| `jawiz_sejarah` | Setiap topik, permainan dan kuiz: betul, jumlah, bintang, masa |
| `jawiz_video` | Pautan video pengajaran |

Peserta hanya boleh melihat rekod sendiri. Peserta boleh memadam akaun sendiri dalam Profil.

## Lihat laporan

Supabase → **SQL Editor**:

- `select * from jawiz_dalaman.laporan_peserta;` senarai peserta, e-mel, bintang, pelekat dan purata kuiz
- `select * from jawiz_dalaman.laporan_bab;` bab yang paling banyak dimain dan purata kuiznya

## Dashboard cikgu

1. Jalankan supabase-dashboard.sql selepas supabase.sql.
2. Buka laporan tanpa log masuk: `update jawiz_dalaman.tetapan set terbuka = true;` Tutup semula: `set terbuka = false`.

Apabila terbuka, sesiapa yang mempunyai pautan boleh membaca nama, e-mel dan kemajuan murid. Dashboard hanya membaca. Padam murid dibuat di **Authentication → Users** dalam Supabase. Log masuk Google hanya untuk aplikasi murid.

## Alamat laman berubah?

Kemas kini **Authentication → URL Configuration** (Site URL dan Redirect URLs) serta Authorized JavaScript origins di Google. Redirect URLs semasa termasuk `https://jawi-7zt.pages.dev/**` dan `https://jawiz.teacherila.com/**`, `https://jawiz7495.teacherila.com/**`. Apabila alamat baharu dipasang, tambah `https://domain/**` di sini dahulu; jika tidak, log masuk kembali ke Site URL.

## Dashboard langsung

- `dashboard/js/langsung.js` menyemak log masuk baharu setiap 5 saat dan menyegarkan halaman setiap 15 saat selagi tab kelihatan. Tiada perubahan pangkalan data diperlukan.
- Aplikasi menghantar tanda hadir setiap 45 saat semasa digunakan (`hadir` dalam `src/cloud.js`). Ia ditumpang pada rekod `last` (medan `h`), jadi `jawiz_peserta.aktif` berubah tanpa menambah sejarah. "Dalam talian" bermaksud aktif dalam dua minit terakhir.
- Ujian: `npm run test:langsung` (aplikasi di 4612, dashboard di 4615) membuka beberapa murid serentak dengan akaun tiruan dan menyemak dashboard tanpa memuat semula.
