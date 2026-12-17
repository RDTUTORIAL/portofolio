# Badung, di Balik Layar · 13 Desember 2026

`npm run dev -- --mode badung` membuka eksperimen tiga maket di komputer lokal. `npm run build:badung` menghasilkan versi uji yang terpisah sesuai [petunjuk pratinjau](../../README.md#badung-di-balik-layar). `npm run dev` dan `npm run build` membuka pintu dan lorong dengan ilustrasi baru. Untuk membandingkannya dengan gambar lama, jalankan `npm run dev:classic`.

## Tur singkat

Geser maket atau gunakan tombol panah saat fokus ada di maket. Tekan Home untuk kembali ke sudut awal. Tanda plus dan tombol utama menjalankan simulasi yang sama. **Lihat cara kerja** membuka laci berisi rangkaian yang menghubungkan tiga tahap. **Ulangi demo** mengembalikan kondisi awal.

| Proyek | Tindakan pengunjung | Hasil simulasi |
| --- | --- | --- |
| Iraga Coffee | Pindai satu stempel | Struk keluar. Saldo contoh berubah dari dua menjadi tiga stempel. |
| Eastland Bali Tour | Pilih rute pantai | Perahu berpindah. Pengunjung dapat membaca hubungan panduan destinasi dengan pilihan paket. |
| Mahaputra Sejahtera | Terima satu paket | Paket bergerak dari konveyor ke forklift. Stok contoh naik dari 12 menjadi 13. |

Semua transaksi hanya simulasi. Pengunjung bisa langsung membuka Karya, Layanan, Tentang atau Kontak. Escape menutup panel dan mempertahankan tahap demo. Pilih simbol bintang lalu **Cari objek** untuk menemukan tujuh benda. Lima penemuan membuka Blueprint dan Draft Room. Penemuan dari versi sebelumnya berlaku selama ID tersimpan di browser yang sama.

## Aset dan data

- [Kode maket](../../src/badung/) membentuk geometri Three.js, sambungan, animasi dan titik interaksi. Konsep visual dan bahan kertas dibuat dengan GPT Image. [Tekstur kertas](../../src/badung/paper.webp) dipakai bersama oleh latar dan material 3D. Model tidak memerlukan akses kamera atau server klien.
- Judul memakai serif sistem. Teks dan kontrol memakai Inter lokal dengan [lisensi yang sudah tersedia](../../public/fonts/inter-license.txt). Dua pengecualian Impeccable khusus Inter berlaku di `src/badung/world.css`. Ikon berasal dari Phosphor yang sudah dipakai situs.
- [Katalog](../../src/badung/projects.js) mengambil 13 proyek web dan delapan karya pribadi dari data lama. [Layanan](../../build/content.js) dan [profil](../../src/data/profile.js) tetap menjadi sumber konten bersama. Mahaputra hanya menampilkan simulasi dan deskripsi publik.
- Nama lengkap, nama pendek, URL kanonis `https://www.daniswara.cv/` dan `/card`, JSON-LD, sitemap, HTML tanpa JavaScript dan `llms.txt` tetap tersedia. Teks layanan 3D berlaku untuk kedua pengalaman.

## Pengujian lokal

- `npm run lint`, 21 tes dalam `npm test`, build standar, build entrance dan build Badung berhasil. `npm audit` melaporkan nol kerentanan. Data terstruktur, alamat kanonis, `llms.txt`, robots dan sitemap cocok antarbuild.
- Chromium menjalankan sembilan keadaan dari ketiga maket di sepuluh lebar layar antara 320 dan 1920 piksel. Pemeriksaan mencakup klik ganda, menahan Enter, menyeret dari tanda plus, rotasi layar, gerak berkurang, navigasi keyboard dan pengembalian fokus. Setelah validasi, kolom yang salah terlihat di bawah judul panel pada 844 × 390, 320 × 480, 390 × 844 dan 1366 × 768. Elemen yang mengumumkan hasil tetap terpasang saat isi berubah.
- Semua 21 tautan profil karya, enam tautan layanan, tiga tautan menuju maket dan empat pilihan kontak diperiksa terhadap data lokal. Pengujian formulir menyimulasikan penolakan, percobaan ulang, konfirmasi dan pembatalan. Tidak ada pesan sungguhan yang dikirim.
- Pengujian lain mencakup tujuh penemuan, Blueprint, Draft Room, penyimpanan rusak atau diblokir, kegagalan gambar, kegagalan modul, WebGL terputus serta halaman tanpa WebGL dan JavaScript. Jalur teks dan kartu tidak meminta kode dunia 3D.

## Performa dan batas pengujian

Chromium 153 di Linux memakai grafis Intel melalui ANGLE. Tabel berisi median tiga kunjungan per ukuran dengan cache kosong ke build lokal. Waktu dihitung hingga penanda interaktif pertama tampil. Transfer mencakup respons yang sudah selesai pada saat itu dan lima detik sesudahnya.

| Layar | Waktu siap | Transfer saat siap | Setelah 5 detik |
| --- | ---: | ---: | ---: |
| Desktop 1366 × 768 | 571 ms | 475 KiB | 475 KiB |
| Simulasi sentuh 390 × 844 | 553 ms | 475 KiB | 475 KiB |

Selama 30 detik memutar dan mengganti proyek di desktop, median laju render mencapai 59,9 FPS. Tidak ada jeda di atas 50 ms dalam sampel 1.783 bingkai. Setelah gerakan berhenti, tidak ada bingkai WebGL baru selama 1,5 detik pengamatan.

Maket meminta tekstur kertas satu kali dan tidak meminta aset koridor. Vite masih memperingatkan ukuran modul 3D yang dimuat terpisah, sekitar 906 kB setelah minifikasi dan 248 kB dengan gzip. Folder publik masih menyimpan aset yang diperlukan versi lama.

Sebelum publikasi, uji di ponsel fisik dengan keyboard virtual, pembaca layar, koneksi lambat dan pengunjung baru. Hasil lokal belum mengukur kondisi jaringan produksi, keterbacaan oleh pembaca layar sungguhan atau hasil pencarian.
