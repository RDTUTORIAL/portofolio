# Arah baru portofolio Danis

**Bahan diskusi · 13 Desember 2026**

Danis memilih untuk mengganti dunia, aset dan cara menjelajah sambil mempertahankan isi proyek, SEO dan fondasi teknis. Tema miniatur dan gaya visual masih dalam pembahasan. Versi standar, prototipe 2.0 dan produksi tetap utuh.

## Kenapa mengganti tekstur saja berisiko kurang terasa

Saat ini pengunjung membuka pintu berstiker, menyusuri lorong panjang, lalu masuk ke empat ruangan. Karya dilihat dengan membalik kartu, eksperimen lewat menara monitor, riwayat lewat pesawat kertas, dan kontak lewat kertas di dermaga. Tutup nama Danis dan hilangkan warna. Urutan gerak kamera, bentuk utama dan tindakan pengunjung masih bisa dikenali.

Ini penilaian atas [alur lokal](../../src/components/canvas/Experience.jsx) dan [rekaman pengujian](rooms-review.md). Situs pembanding belum ditinjau. Jika tersedia, bandingkan layar pertama, urutan klik, gerakan kamera, bentuk objek, bunyi dan transisi secara berdampingan. Catat kemiripan yang harus dihindari tanpa memakai gambarnya sebagai bahan generasi.

| Pilihan | Yang berubah | Konsekuensi |
| --- | --- | --- |
| Gambar ulang aset | Buat tekstur, karakter, detail pintu, ikon dan suara baru pada susunan lama. | Perubahan kode paling kecil. Siluet dan urutan kunjungan masih dekat dengan versi sekarang. |
| Tur sketsa baru | Ganti lorong dengan tempat terbuka, buat objek baru dan rancang ulang cara membuka proyek. Pertahankan gaya tinta serta rasa berkeliling. | Sebagian teknik ilustrasi bisa dipakai lagi. Nuansa dunia sketsa masih dominan. |
| Dunia baru berdasarkan karya Danis | Buka langsung satu miniatur yang bisa dibongkar. Tunjukkan apa yang pelanggan lakukan dan apa yang software kerjakan ketika itu terjadi. | Membutuhkan desain objek, kamera dan navigasi baru. Beri batas satu proyek dulu sebelum memperluas produksi. |

**Pilihan Danis adalah yang ketiga.** Pertahankan bagian teknis yang terbukti berguna dan jelas asalnya. Rancang ulang bagian yang dilihat, disentuh dan didengar pengunjung.

## Contoh yang bisa diuji lebih dulu

Nama kerja konsep ini **Badung, di Balik Layar**. Bayangkan miniatur satu ruas usaha di atas alas kayu dengan cahaya sore, keramik hijau tua, tepi terakota dan penanda biru. Ini tempat rekaan yang terinspirasi pekerjaan Danis di Bali. Hindari membuat replika lokasi usaha atau menyiratkan bahwa semua proyek berada di jalan yang sama.

1. **Tiba di konter.** Di layar pertama terlihat Danis, Creative Software Engineer, Badung · Bali, sebuah kedai kopi kecil dengan satu sisi terbuka, serta pilihan langsung untuk melihat semua proyek, layanan dan kontak. Di ponsel, konter mengisi lebar layar. Pengunjung tidak perlu berjalan atau menyelesaikan intro.
2. **Coba satu transaksi.** Ketuk pemindai di samping cangkir atau pilih tombol “Coba satu stempel”. Contoh akun member menerima satu stempel. Simulasi berlangsung lokal, memakai data rekaan dan bisa diulang. Tidak perlu kamera, login maupun akses ke sistem klien.
3. **Lihat di balik konter.** Sisi kedai terbuka seperti maket potong. Pengunjung bisa mengikuti satu peristiwa dari pemindai staf ke akun member. Penjelasan singkat menerangkan bagian yang dibuat Danis dengan Laravel, React dan Tailwind CSS. Tautan studi kasus Iraga Coffee di `/?view=text#iragacoffe` tetap bisa dipilih sejak awal.
4. **Pilih langkah berikut.** Buka karya lain, lihat layanan aplikasi web atau hubungi Danis. Tombol kembali mengembalikan fokus ke objek semula. Pengunjung yang memilih pengurangan gerak melihat kedua kondisi secara langsung.

Kunci konsep ini adalah kemampuan melihat **apa yang dilakukan pengguna dan apa yang dibangun Danis** pada kejadian yang sama. Kalau nama kedai dan semua ornamen Bali dilepas, interaksi itu harus tetap menceritakan proyeknya. Jika orang mengira ini situs pemesanan kopi, perjelas identitas Danis dan letakkan tindakan “Lihat cara kerjanya” di depan sebelum memoles ilustrasi.

## Kalau contoh pertama berhasil

| Kebutuhan | Pengalaman yang diusulkan |
| --- | --- |
| Lihat karya | Tiga miniatur pilihan dan daftar ringkas seluruh 21 karya. Satu pilihan membuka studi kasus. Tidak perlu membuat 21 dunia. |
| Eastland Bali Tour | Pilih contoh paket di meja perjalanan, lihat kaitannya dengan panduan destinasi dan opsi pemesanan. Jangan membuat transaksi sungguhan. |
| Mahaputra Sejahtera | Pindahkan satu kotak contoh dari pembelian ke stok. Gunakan ilustrasi dan angka fiktif berlabel simulasi. Jangan tampilkan layar internal atau data karyawan. |
| Layanan dan eksperimen | Enam layanan tetap bisa dibuka langsung. Meja elektronik dapat memperagakan sinyal sensor simulasi menuju aplikasi. Bedakan demo, eksperimen pribadi dan pekerjaan klien. |
| Tentang Danis | Catatan pendek di meja kerja menghubungkan mulai belajar di kelas 6, LKS dan pekerjaan saat SMK. Gunakan [riwayat yang sudah ada](../../src/data/profile.js). |
| Kontak dan eksplorasi | Sediakan kontak langsung sepanjang kunjungan. Jika formulir dipakai, struk mini hanya keluar sesudah konfirmasi server. Pertahankan progres tujuh rahasia dan akses yang sudah terbuka. Semua informasi penting bebas diakses. |

## Produksi aset

- **Pilah sumber.** Ada 245 berkas di `public/textures`, termasuk 75 varian `_painted`, logo dan gambar proyek. Sembilan WebP prototipe di bawah `src` terpisah dari hitungan ini. Inventarisasi juga suara, font, ikon, kursor, efek transisi dan kode yang akan digunakan ulang. Catat sumber, izin, kredit, pemakaian dan keputusan untuk tiap kelompok. Buat pengganti mandiri bila asalnya belum jelas.
- **Buat satu keluarga visual.** Setelah arah dipilih, gambar dua alternatif untuk adegan yang sama. Bandingkan maket kayu dan keramik dengan versi kertas potong berwarna. Pilih lewat siluet tanpa logo, keterbacaan ponsel dan kecocokan dengan Danis. Tetapkan skala, cahaya, palet, tipografi, bentuk tombol dan respons sentuhan sebelum produksi massal.
- **Gunakan GPT Image untuk gambar.** Mulai dari konsep buatan sendiri, ilustrasi panel dan bahan permukaan seperti serat kayu, kertas struk atau glasir. Cek sambungan tekstur berulang, arah cahaya, ukuran saat dilihat dekat dan ketajaman di ponsel. Simpan master di luar aset publik. Gunakan warna material sederhana untuk permukaan polos.
- **Bangun volume dan gerak di 3D.** Modelkan alas, konter, pemindai, cangkir dan panel berengsel sebagai benda terpisah. Uji sudut kamera dan area sentuh dengan bentuk sederhana dulu. Gunakan geometri Three.js atau model Blender bila bentuknya perlu, lalu pasang tekstur. Teks, angka dan kontrol dibuat langsung di antarmuka agar bisa dibaca dan diakses dengan keyboard.
- **Jaga bukti asli.** Pertahankan cuplikan proyek publik dan logo yang disetujui. Beri label ilustrasi pada simulasi. Untuk potret baru, gunakan referensi milik Danis yang disetujui. Perbarui avatar kartu, metadata, gambar berbagi dan teks alternatif bersama-sama bila identitas visual berubah.

## Urutan keputusan

| Tahap | Hasil yang ditinjau | Kapan layak lanjut |
| --- | --- | --- |
| 1. Arah | Pilihan skala rombak dan daftar ciri lama yang ditinggalkan. | Danis memilih seberapa banyak identitas lama ingin dipertahankan. |
| 2. Gambar konsep | Dua versi layar pertama desktop dan ponsel, plus tampilan sesudah satu stempel. | Tutup logo, bandingkan dengan versi lama dan nilai perbedaan siluet, gerak serta tindakan pertama. Pengunjung bisa menemukan proyek dan kontak. |
| 3. Prototipe terbatas | Satu alur Iraga Coffee dari konter sampai studi kasus dan kontak dalam pratinjau lokal terpisah. | Interaksi jelas dengan sentuh, mouse dan keyboard. Uji tiga orang yang belum mengenal situs. Minta mereka menjelaskan siapa Danis, apa yang dia buat dan cara menghubunginya. Catat bagian yang membingungkan. |
| 4. Produksi | Lengkapi hanya aset yang terlihat, dua miniatur lain, indeks karya, layanan, cerita, kontak dan detail suara. | Seluruh tujuan bisa dicapai tanpa memainkan simulasi. Karya privat tetap aman dan progres lama terjaga. |
| 5. Pemeriksaan dan rilis | Rekaman desktop dan ponsel, uji aksesibilitas, performa, konten dan daftar aset final. | Periksa hasil bersama Danis. Publikasi memerlukan keputusan terpisah. Simpan versi stabil untuk pemulihan. |

**Batas teknis.** Pertahankan data proyek, URL, HTML bilingual, JSON-LD, `llms.txt`, `/card` dan domain kanonis `www.daniswara.cv`. Sesuaikan deskripsi lorong dan instruksi pembaca layar pada versi yang benar. Periksa [daftar muat awal](../../src/config/texturePreloadList.js) agar prototipe baru tidak ikut mengunduh pintu dan lorong lama. Pastikan aset yang dipensiunkan juga keluar dari hasil build publik setelah semua rujukan berpindah.

**Batas pengujian.** Bandingkan dengan [hasil lokal saat ini](rooms-review.md) pada perangkat dan jaringan yang sama. Ukur sampai pengunjung bisa membuka proyek pertama, transfer awal, penggunaan memori setelah navigasi berulang dan kelancaran saat maket bergerak. Target awal 55 FPS desktop dan 30 FPS ponsel fisik. Jika terlalu berat, kurangi detail atau sediakan gambar statis interaktif. Uji kegagalan aset, tanpa WebGL, pengurangan gerak, zoom, rotasi, tautan langsung dan pengiriman formulir simulasi.

Dua studi visual untuk satu transaksi sudah tersedia dalam sketsa diskusi lokal. Tunda pembuatan dunia lengkap sampai interaksi itu terbukti jelas dan terasa khas Danis.
