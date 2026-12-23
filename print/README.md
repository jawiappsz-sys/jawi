# Lembaran kerja JawiZ

22 bab, 9 atau 10 halaman setiap bab termasuk kulit, 210 halaman semuanya. A4 potret, hitam putih, skala 100%.

## Jana semula

Dari folder ini, dengan Google Chrome dipasang:

    npm ci
    node buat.mjs                  # semua bab ke ../public/pdf
    node buat.mjs 7 8              # bab tertentu sahaja
    node buat.mjs --ujian /tmp/x   # ke folder lain untuk semakan

Hasil: `<bab>.pdf` (lembaran), `skema-<bab>.pdf` (jawapan, dua halaman sekeping), `latihan.pdf` dan `skema.pdf` (22 bab). Skrip melaporkan teks yang terkeluar daripada kotak dan bab yang bukan 5 hingga 10 halaman.

## Fail

- `isi/a.mjs` hingga `isi/d.mjs`: soalan setiap bab, ditulis dalam Rumi. `j` ialah jenis halaman, `t` tajuk, `a` arahan.
- `kamus.txt`: satu ejaan Jawi bagi setiap perkataan, dengan sumbernya. Betulkan ejaan di sini sahaja dan semua halaman serta skema ikut berubah. Perkataan yang tiada dalam kamus menghentikan skrip.
- `jenis.mjs`: susun atur setiap jenis halaman. `hias.mjs`: kulit bab. `gaya.css`: rupa.
- `kurus.mjs`: mengecilkan PDF tanpa mengubah rupa. Pakej laman perlu kekal sekitar 30 MB kerana muat naik 34 MB ditolak Netlify.
- `garisan.mjs`: menukar ilustrasi `public/montaj` kepada lukisan garisan dalam `pic`.

Beberapa ejaan mengikut aplikasi atau buku dan berbeza daripada kamus DBP; ia ditanda JawiZ dalam `kamus.txt`. Mintalah guru Jawi menyemaknya sebelum digunakan secara rasmi.
