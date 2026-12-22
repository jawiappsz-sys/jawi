# Sambung JawiZ ke Supabase

Kod dan pangkalan data sudah siap. Langkah di bawah dibuat dalam akaun Supabase sendiri.

1. Buka supabase.com dan bina projek baharu. Pilih rantau Singapore.
2. Buka **SQL Editor**, tampal seluruh isi `supabase.sql`, tekan **Run**. Fail ini selamat dijalankan semula.
3. **Authentication → Sign In / Providers**
   - Hidupkan **Allow anonymous sign-ins**. Ini untuk murid (kod kelas + PIN, tanpa e-mel).
   - Hidupkan **Google** dan isi Client ID serta Secret daripada Google Cloud. Ini untuk guru dan ibu bapa.
4. **Authentication → URL Configuration**: Site URL `https://jawiz.netlify.app/`. Tambah alamat sama dalam Redirect URLs.
5. **Project Settings → API Keys**: salin Project URL dan kunci **publishable** (atau anon) ke dalam `config.js`. Jangan guna kunci secret atau service_role.
6. Terbitkan semula folder `dist`. Dalam projek sumber, fail itu ialah `public/config.js` (bina semula). Dalam folder siap terbit, ubah `config.js` terus.

## Cara guna

- Guru: Profil → Ruang guru → log masuk Google → bina kelas → tambah murid → cetak kad PIN.
- Murid: "Saya ada kod kelas" → kod, nama, PIN. Kemajuan mengikut murid ke mana-mana peranti.
- Lima PIN salah mengunci murid itu 10 minit. PIN baharu melog keluar semua peranti lama.
- Kemajuan luar talian masuk giliran dan dihantar apabila Internet kembali.
- Guna nama panggilan sahaja untuk murid, bukan nama penuh.
