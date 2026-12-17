# Uji lokal Portfolio 2.0 · 13 Desember 2026

Kandidat ini berada di cabang `portfolio/seo-entrance-prototype`. Jalankan `npm run dev -- --mode entrance` untuk melihat tahap 06–10. Jalankan `npm run dev:classic` untuk tampilan standar. Produksi, DNS dan alamat kanonis tetap sama. Belum ada publikasi pratinjau atau promosi ke produksi.

## Yang bisa dicoba

- **Koridor.** Ketuk gambar untuk melihat detail, lalu gunakan tombol tutup atau Escape. Geser untuk berjalan. Saat ruangan perlu lebih dari delapan detik, pilih menunggu atau membaca bagian yang sama di HTML. Jika pemuatan gagal, tersedia tautan ke teks dan pilihan memulai ulang pengalaman 3D.
- **Gallery.** Balik kartu Eastland Bali Tour, Iraga Coffee atau Mahaputra Sejahtera. Tautan di atas kartu membuka artikel di tab terpisah. Mahaputra tetap berlabel PRIVATE dan hanya menampilkan ilustrasi serta deskripsi publik.
- **Studio.** Gunakan dua tautan di bawah meja untuk membaca layanan AI dan IoT. Monitor tetap bisa digeser dan diputar.
- **About.** Tiga sketsa menggambarkan awal belajar di kelas 6, kompetisi LKS, dan pekerjaan sejak SMK. Fakta yang sama tersedia di profil HTML dan `llms.txt`. Versi 3D dan HTML memakai sumber teks Inggris yang sama.
- **Contact.** Formulir mengikuti kertas di dermaga. Pada prototipe, kamera kembali menghadap laut sesudah server mengonfirmasi pengiriman. Konfirmasi teks tetap muncul jika gambar botol gagal atau gerakan tambahan dimatikan. Versi standar memakai gambar kertas 3D lama. Untuk karakter di luar ASCII, bidang formulir native menggantikan teks 3D agar pesan tetap terbaca tanpa font dari CDN.

Kelima ilustrasi baru dibuat dengan GPT Image, lalu diekspor menjadi WebP dengan nama berisi hash dari Vite. Master PNG tersimpan di luar direktori publik. Sketsa belajar dipakai kembali di About. Gambar untuk ruangan lain tidak diminta saat pintu masuk dimuat.

## Pengukuran

Chromium 153 di Linux memakai GPU Intel terintegrasi lewat ANGLE. Setiap baris merangkum median tiga kunjungan dengan cache kosong ke build Vite lokal, tanpa input selama pengukuran. Waktu siap dihitung hingga kontrol navigasi muncul. Transfer kumulatif mencakup aset yang sudah selesai dimuat pada titik tersebut dan lima detik kemudian. Simulasi sentuh memakai mesin desktop yang sama.

| Versi | Ukuran | Waktu siap | Transfer saat siap | Transfer setelah 5 detik |
| --- | --- | ---: | ---: | ---: |
| Standar | 1366 × 768 | 3,92 dtk | 5.144 KiB | 5.145 KiB |
| Prototipe | 1366 × 768 | 3,87 dtk | 5.108 KiB | 5.151 KiB |
| Standar | 390 × 844 | 3,55 dtk | 4.297 KiB | 4.297 KiB |
| Prototipe | 390 × 844 | 3,54 dtk | 4.261 KiB | 4.289 KiB |

Keempat titik transfer dan kedua waktu siap berada dalam anggaran lokal. Selisih waktu yang kecil belum membuktikan percepatan di internet. Dalam satu lintasan desktop sekitar 30 detik dari Entrance sampai koridor, median 59,9 FPS dengan satu jeda antarbingkai di atas 50 ms. Vite masih memberi peringatan untuk chunk App sekitar 1,02 MB sebelum gzip dan 286 kB setelah gzip.

Lima siklus buka–tutup Studio menghasilkan ukuran heap JavaScript 19,0, 19,3, 19,5, 19,7 dan 19,8 MiB setelah pembersihan memori. Jumlah simpul DOM tetap 751 dan jumlah listener tetap 398. Kenaikan 0,8 MiB perlu diamati pada sesi lebih panjang. Pengukuran ini tidak mencakup memori GPU.

## Hasil pemeriksaan

- `npm run lint`, `npm test` (15 tes), build mode entrance dan pemeriksaan whitespace berhasil. `npm audit` melaporkan nol kerentanan. Tidak ada dependensi baru.
- Uji Chromium mencakup empat pintu manual, peta, kembali ke koridor, Escape ketika peta terbuka, tutup detail dan pemulihan fokus. Inspeksi sentuh tetap bisa ditutup setelah orientasi berubah. Empat rahasia tersimpan ditambah rahasia pesawat membuka Blueprint dan Draft Room. Muat ulang mempertahankan lima penemuan.
- Pengujian kegagalan mencakup modul Gallery yang ditunda 10,5 detik dan modul yang diblokir. Ketika modul diblokir, browser melaporkan kegagalan impor yang disengaja. Tautan ke teks tetap berfungsi. Menahan unduhan gambar koridor dan kompetisi tetap memungkinkan masuk dan membuka About. Saat kedua gambar Eastland gagal, nama dan tautan artikel tetap tersedia.
- Ketiga belas kartu Gallery diuji dengan klik dan sentuhan. Tiga tautan pilihan mengarah ke ID artikel yang sesuai. Studio diuji dengan gestur putar, tautan AI melalui keyboard dan keluar, serta About dengan dua siklus maju dan mundur. Teks, kartu kontak dan tombol salin diuji pada lebar 320 px. Pengujian mencakup zoom HTML 200%, WebGL tidak tersedia, skrip gagal, JavaScript nonaktif dan simulasi berbagi beserta pembatalannya. Firefox 155 diperiksa secara visual untuk HTML dan kartu.
- Semua pengiriman di pengujian menggunakan data sintetis dan respons Web3Forms simulasi. Input kosong menghasilkan nol permintaan. Dua pengiriman beruntun menghasilkan satu permintaan. HTTP gagal, nilai sukses palsu, JSON rusak dan koneksi terputus mempertahankan isian. Hanya HTTP sukses disertai nilai boolean benar yang mengonfirmasi pesan. Uji lain mencakup gambar botol diblokir, pengurangan gerak dan keluar saat permintaan tertunda. Tidak ada pesan nyata yang dikirim atau isi formulir yang dicatat.
- Kedua alamat kanonis, enam layanan, 21 artikel dan profil teks diperiksa dari hasil build. Halaman yang tidak ada menghasilkan HTTP 404 pada pratinjau lokal. Belum ada pengukuran peringkat Google atau jawaban langsung Gemini untuk perubahan lokal ini.

## Batas keputusan rilis

Pengujian perangkat nyata Android dan iPhone, keyboard virtual, pembaca layar, WebGL di Firefox aktivitas tab latar belakang dan pemeriksaan produksi masih terbuka. Belum ada rangkaian tiga lintasan FPS per perangkat. Angka lokal tidak cukup untuk menyatakan target perangkat fisik tercapai. Konten HTML dan empat jalur kontak tetap tersedia jika 3D tidak dapat digunakan.

Danis menilai desain dan menyetujui rilis secara terpisah. Sebelum publikasi, catat deployment produksi stabil yang akan dipulihkan jika terjadi regresi dan ikuti [tahap 12](implementation-plan.md#12--pratinjau-publikasi-pemantauan-dan-pemulihan). Untuk kembali ke tampilan standar secara lokal, jalankan tanpa mode entrance. Saat menguji Contact, gunakan simulasi jaringan karena kedua build tetap memakai tujuan Web3Forms yang sudah ada.
