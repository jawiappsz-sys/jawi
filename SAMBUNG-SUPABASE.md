# JawiZ dan Supabase

Pangkalan data, alamat laman dan `public/config.js` sudah disediakan. Tinggal menghidupkan Google.

## Hidupkan log masuk Google

1. Buka console.cloud.google.com, bina projek **JawiZ**.
2. **Google Auth Platform → Get started**: nama aplikasi JawiZ, e-mel sokongan, pilih **External**.
3. **Audience → Publish app**, supaya semua orang boleh masuk dan bukan penguji sahaja.
4. **Clients → Create client → Web application**
   - Authorized JavaScript origins: `https://jawiz.netlify.app`
   - Authorized redirect URIs: `https://malnzuyyhsarhwtbozqd.supabase.co/auth/v1/callback`
5. Supabase → **Authentication → Sign In / Providers → Google**: hidupkan, tampal Client ID dan Client Secret, **Save**.

Butang "Masuk dengan Google" muncul sendiri di JawiZ. Tidak perlu terbitkan semula.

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
2. Tambah cikgu utama pertama: `insert into jawiz_dalaman.cikgu(emel, utama) values ('emel-cikgu', true) on conflict (emel) do update set utama = true;`
3. Tambah alamat dashboard dalam **Redirect URLs** dan Authorized JavaScript origins di Google.

Cikgu lain ditambah dari halaman Cikgu dalam dashboard. Cikgu biasa hanya melihat laporan. Cikgu utama juga boleh menambah atau membuang cikgu dan memadam murid.

## Alamat laman berubah?

Kemas kini **Authentication → URL Configuration** (Site URL dan Redirect URLs) serta Authorized JavaScript origins di Google.
