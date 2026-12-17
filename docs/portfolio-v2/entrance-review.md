# Hasil uji lokal Entrance · 13 Desember 2026

Tahap 01–05 dari [rencana kerja](implementation-plan.md) sudah menghasilkan dua build lokal. Jalankan `npm run dev:classic` untuk tampilan biasa atau `npm run dev -- --mode entrance` untuk mencoba prototipe. Belum ada perubahan di produksi.

## Yang perlu dilihat Danis

1. Di desktop, arahkan kursor ke jendela. Di layar sempit, ketuk jendela di atas papan. Lengan memakai gambar avatar asli dan berputar pada siku. Periksa apakah wajah tetap mudah dikenali.
2. Lihat cabang, daun dan burung. Pada kelas menengah hanya ada tiga daun dan cabang. Pada kelas rendah atau dengan pengurangan gerak aktif, hiasan bergerak tambahan tidak dimuat. Pintu bisa langsung dipilih.
3. Masuk dan buka peta. Pilih *Profile & services* untuk memeriksa ringkasan Indonesia, tiga contoh kerja dan tautan kontak.

## Hasil pengukuran

Pengujian memakai Chromium lokal dengan GPU Intel terintegrasi. Ukuran desktop 1366 × 768 dan simulasi sentuh 390 × 844. Angka berikut merupakan median tiga sesi baru tanpa input. Transfer kumulatif mencakup permintaan dari awal navigasi hingga lima detik setelah navigasi Entrance muncul. Waktu siap memakai munculnya kontrol navigasi setelah preloader sebagai pendekatan. Pengukuran ini tidak mewakili akses internet atau ponsel fisik.

| Skenario | Awal | Optimasi | Prototipe |
| --- | ---: | ---: | ---: |
| Transfer desktop | 5.802 KiB | 5.144 KiB | 5.186 KiB |
| Transfer simulasi ponsel | 5.084 KiB | 4.296 KiB | 4.324 KiB |
| Waktu siap desktop | 4,12 dtk | 3,94 dtk | 3,96 dtk |
| Waktu siap simulasi ponsel | 3,71 dtk | 3,57 dtk | 3,56 dtk |

Setelah perbaikan cache gambar privat dan simbol Studio, satu pengukuran ulang tiap build mengonfirmasi angka transfer yang sama setelah pembulatan. Satu lintasan desktop selama 30 detik dari pintu ke koridor menghasilkan median 59,9 FPS. Uji pertama yang memicu aktivasi browser melalui alat otomatis dikeluarkan dari tabel karena dapat mengunduh musik sebelum aksi pengunjung.

## Verifikasi dan batasan

- Lint, dua build, 12 tes Node dan pemeriksaan whitespace berhasil. Audit npm saat pengujian melaporkan nol kerentanan. Vite masih memperingatkan ukuran chunk App sekitar 1,02 MB sebelum gzip. Kartu dan jalur teks eksplisit tidak memerlukan kode adegan tersebut.
- Uji browser mencakup sentuhan, klik ganda, perubahan orientasi, gambar dekoratif gagal, preferensi gerak, kelas rendah, akses teks lewat Tab dan Enter, tanpa JavaScript, tanpa WebGL, skrip diblokir, tautan proyek langsung dan salin tautan kartu.
- Keempat ruangan terbuka melalui peta dengan koneksi eksternal diblokir. Kembali ke koridor dan Escape berfungsi. Karakter dekoratif Studio sekarang tersedia di font lokal. Pengiriman formulir tidak diuji dengan pesan nyata.
- Mahaputra dan Data Management menggunakan sampul ilustrasi netral beralamat baru. Gambar dashboard lama sudah dikeluarkan dari build. Salinan yang tersimpan di browser pengguna atau deployment lama tetap memerlukan perhatian saat rilis.
- Nama, 6 layanan dan 21 proyek diperiksa di hasil build. Iraga Coffee, Eastland Bali Tour dan Mahaputra Sejahtera memiliki penjelasan alur kerja yang konsisten di HTML, JSON-LD dan teks. Hasil Gemini, indeks dan peringkat Google belum diukur.
- Penilaian Danis atas Entrance mendahului perluasan visual ke area lain. Uji Android fisik, Safari iPhone, pengukuran memori berulang dan validasi deployment masih terbuka sebelum rilis visual.
