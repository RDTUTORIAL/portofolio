# Danis Portfolio 2.0 · Implementation Plan

> **For agentic workers** — Gunakan `superpowers:executing-plans` untuk eksekusi berurutan atau `superpowers:subagent-driven-development` bila Danis memilih pembagian per tugas. Tanda `- [ ]` adalah pekerjaan masa depan. Baca [rancangan pengalaman](README.md) dan rencana ini sebelum mulai.

**Tujuan** — Buat identitas, enam layanan dan 21 karya Danis mudah ditemukan, ringan dibuka dan mudah dipahami. Siapkan perubahan dunia sketsa secara bertahap setelah persetujuan visual.

**Arsitektur** — Vite menghasilkan HTML profil, kartu, metadata, JSON-LD dan teks dari data bersama. React Three Fiber memuat Entrance dan Corridor lebih dahulu, lalu mengimpor ruangan saat dibuka. Lapisan visual tambahan harus bisa gagal sendiri tanpa memblokir adegan inti.

**Teknologi** — Vite 7, React 19, Three.js 0.182, React Three Fiber 9, Drei 10, GSAP 3, Sass, ESLint dan Node Test Runner. GPT Image untuk ilustrasi saat tahap visual disetujui.

**Status 12 Desember 2026** — Dokumen siap ditinjau. Perintah dan perubahan di bawah merupakan langkah pelaksanaan. Hasil awal pada salinan kerja saat rencana disusun ialah lint bersih, build berhasil dan 9 tes lulus. Vite melaporkan chunk App 1.017,49 kB, 285,73 kB setelah gzip. Angka ini hanya ukuran satu berkas.

## Urutan dan titik keputusan

| Tahap | Hasil yang bisa diperiksa | Keputusan |
| --- | --- | --- |
| 01–03 · Dasar | Catatan pembanding, daftar pembersihan, tiga studi kasus, bukti SEO dan kinerja | Bisa lanjut ke 11–12 untuk rilis dasar dengan tampilan 3D lama. |
| 04–05 · Prototipe | Satu Entrance yang bisa dicoba sampai masuk koridor lama | Danis menilai avatar, gerak, keterbacaan dan perbandingan ponsel. Hanya perluas jika disetujui. |
| 06–10 · Area lanjutan | Corridor, Gallery, Studio, About dan Contact, satu per satu | Uji masuk, interaksi dan keluar setiap kali selesai satu area. Tunda lapisan yang gagal. |
| 11–12 · Rilis | Laporan pengujian, pratinjau, versi pemulihan dan catatan pascarilis | Promosikan hanya kandidat yang lulus dan mendapat izin publikasi. |

## Global Constraints

- Pertahankan versi publik sekarang. Semua pekerjaan visual mulai tahap 04 berada dalam pratinjau terpisah setelah rancangan disetujui. Jangan buat rute publik khusus prototipe.
- Gunakan `https://www.daniswara.cv/` dan `https://www.daniswara.cv/card`. Pertahankan seluruh ID, empat tautan kontak, 6 layanan, 13 proyek Gallery, 8 eksperimen Studio dan dua bahasa ringkasan.
- Peta, pintu, jalan keluar, preferensi audio, tujuh rahasia dan ambang lima penemuan tetap berfungsi. Informasi inti selalu tersedia sebagai HTML. Jangan menambahkan dependensi, pelacak, backend, klaim hasil atau profil sosial baru.
- Pertahankan warna kertas `#f7f7f3`, grafit `#17191d`, biru `#315fbe`, Cabin Sketch, Rubik Scribble dan Inter. Gunakan komponen, pengaturan kualitas dan sumber konten yang ada.
- Anggaran usulan terhadap dasar teroptimasi ialah tambahan 300 KiB desktop dan 150 KiB ponsel, waktu siap maksimal 110% serta median 55 FPS desktop dan 30 FPS ponsel. Metode di 01 dan 11 berlaku untuk setiap kandidat.
- Selesaikan satu tugas dengan uji terarah dan tinjau selisih berkas. Bila membuat commit, pisahkan per tugas dan pilih hanya berkas yang relevan. Jangan menimpa perubahan lokal yang sudah ada.

## Review Focus

1. **R1 · Tautan langsung di ponsel** — Tanpa JavaScript, tanpa WebGL 2 atau saat skrip gagal, proyek dan kontak masih dapat dibaca. Uji di 03.
2. **R2 · Aset terlambat atau gagal** — Gangguan dekorasi atau ruangan tidak boleh mengunci pintu dan kamera. Uji di 05 dan 06.
3. **R3 · Gerakan dan input berubah** — Perubahan preferensi saat berjalan, layar berputar, ketuk dan geser tidak boleh menggandakan aksi. Uji di 04, 05 dan 06.
4. **R4 · Proyek privat** — Tautan `#`, isi data sensitif atau gambar yang belum disetujui tidak ikut dipublikasikan. Uji di 02, 03 dan 07.
5. **R5 · Pengiriman ganda atau gagal** — Botol hanya berlayar satu kali per kiriman sukses. Isian yang gagal tetap tersedia. Uji di 10.

## Peta berkas

Semua jalur relatif terhadap akar repositori. Di tahap 04–10, `canvas/` berarti `src/components/canvas/`. Buat berkas yang ditandai baru hanya ketika tahapnya dijalankan.

| Tanggung jawab | Lokasi |
| --- | --- |
| Identitas dan bukti | `src/data/profile.js`, `src/data/galleryProjects.js`, `src/components/canvas/rooms/Studio/contentData.js`, `build/content.js` |
| HTML dan indeks | `build/portfolio.jsx`, `vite.config.js`, `src/main.js`, `src/card/CardPage.jsx`, `src/card/share.js`, `public/robots.txt`, `public/sitemap.xml`, `vercel.json` |
| Pemuatan | `src/App.jsx`, `src/config/texturePreloadList.js`, `src/components/dom/Preloader.jsx`, `src/components/canvas/Experience.jsx` |
| Kualitas dan interaksi | `src/context/PerformanceProvider.jsx`, `src/context/PerformanceContext.js`, `src/context/SceneProvider.jsx`, `src/hooks/useInfiniteCamera.js`, `src/components/ui/NavigationUI.jsx` |
| Progres dan akses | `src/data/secretContent.js`, `src/context/SecretsProvider.jsx`, `src/context/AchievementsProvider.jsx`, `src/components/ui/ScreenReaderOverlay.jsx`, `src/components/ui/GlobalOverlay.jsx` |
| Pemeriksaan | `tests/portfolio.test.mjs`, lalu `tests/scene-motion.test.mjs` yang baru untuk prototipe. Uji interaktif memakai build preview lokal. |

## 01 · Ambil pembanding yang bisa diulang

- [ ] Jalankan `git status --short --untracked-files=all` dan `git diff --stat`. Catat revisi dan simpan salinan aman perubahan lokal termasuk berkas baru. Gunakan kondisi kerja yang berisi optimasi terdahulu sebagai pembanding A. HEAD saja belum memuat seluruh pekerjaan.
- [ ] Jalankan `node --version`, `npm --version`, `npm run lint` dan `npm test`. Instal dengan `npm ci` hanya pada checkout yang memerlukannya. `npm test` membangun ulang `dist/` melalui `pretest`. Catat semua kegagalan awal dan ukuran chunk.
- [ ] Jalankan `npm run preview`. Catat kondisi Entrance, peta, empat ruangan, teks dan kartu pada 1366 × 768 serta 390 × 844. Simpan tangkapan di luar aset publik. Untuk perangkat nyata pilih laptop GPU terintegrasi dan Android kelas menengah, keduanya 60 Hz dengan Chrome. Catat model, GPU, OS, browser, DPR, tier, jaringan dan konfigurasi analitik.
- [ ] Ukur tiga kunjungan cache kosong per perangkat. Catat waktu dari navigasi hingga preloader hilang dan pintu menerima input, transfer sejak navigasi pada titik itu dan lima detik setelahnya tanpa interaksi. Gunakan kolom transfer jaringan, bukan penjumlahan ukuran berkas di disk. Ambil median per metrik.
- [ ] Rekam tiga lintasan 30 detik dengan urutan sama, 10 detik di depan pintu, 10 detik masuk dan 10 detik bergerak di koridor. Catat median FPS, jeda panjang, jumlah permintaan per ruangan dan memori setelah lima siklus buka–tutup.
- [ ] Simpan bukti per kandidat dalam satu lembar kerja lokal dengan kolom `versi | perangkat | skenario | waktu siap | KiB siap | KiB +5 dtk | FPS | hasil | catatan`. Jangan menyimpan isi formulir, token atau rekaman pribadi.
- [ ] Catat hasil awal [uji penemuan dan ringkasan](#uji-penemuan-dan-ringkasan) untuk domain aktif bila tersedia. Pisahkan hasil situs aktif dari isi build A yang mungkin belum pernah dipublikasikan.

## 02 · Optimasi dan pembersihan tanpa mengubah tampilan

- [ ] Cocokkan daftar permintaan A dengan `initialTextures`, impor dinamis `RoomInterior`, font, audio dan komponen yang disembunyikan. Urutkan berkas berdasarkan biaya transfer, dekode dan eksekusi. Identifikasi penyebab chunk App yang besar sebelum mencoba memisahkannya.
- [ ] Telusuri kandidat kode atau aset tak terpakai dengan `rg -n --fixed-strings` terhadap nama, potongan nama dan direktori. Periksa pembentukan jalur dinamis, varian painted, CSS, shader, build, mode Blueprint dan perangkat sentuh. Simpan yang belum terbukti mati.
- [ ] **R4** Audit aset setiap entri privat. Khusus Mahaputra periksa `public/textures/gallery/mahaputra.webp`, `public/textures/gallery/mahaputra_painted.webp` dan `public/textures/about/img/mahaputra.webp`. Gunakan hanya gambar aman yang disetujui. Jika ragu, simpan sumber secara privat lalu gunakan sampul netral dalam kandidat. Periksa juga keluaran `dist/` dan URL gambar lama. Tunjukkan setiap perbedaan visual untuk persetujuan.
- [ ] Hapus hanya kode dan salinan aset yang terbukti tidak terpakai. Untuk berkas besar yang masih dipakai, uji satu perubahan setiap kali, misalnya menunda aset ruangan atau mengurangi resolusi tekstur di atas kebutuhan layar. Jaga alpha, kontras dan ketajaman. Jangan menaikkan batas peringatan Vite untuk menyembunyikan masalah.
- [ ] Jalankan `npm run lint` dan `npm test`, lalu ulangi 01. Pastikan empat modul ruangan dan media khususnya belum diunduh sebelum ruangan diminta. Pertahankan optimasi yang menunjukkan manfaat terukur tanpa regresi. Catat alasan jika peringatan ukuran bertahan.

## 03 · Perkuat profil, pencarian dan ringkasan AI

**Kontrak** — `UNIQUE_PROJECTS` dan `CONTENT_DATA` tetap sumber proyek. Gunakan `services[].example` untuk merujuk ID yang sudah ada. Pertahankan `profileText(): string`, `Portfolio()`, `Metadata({ card })` dan ID `/#person` yang sama untuk dua halaman.

- [ ] Tambahkan tes `selected work explains the workflow without exposing private systems` di `tests/portfolio.test.mjs`. Ambil blok artikel dengan pola yang sudah dipakai untuk mencocokkan ID. Pastikan kalimat alur kerja yang dipilih muncul sekali per artikel, bisa dibaca di profil teks dan konsisten dengan deskripsi JSON-LD. Contoh pemeriksaan untuk artikel Iraga Coffee, Eastland Bali Tour dan Mahaputra Sejahtera mengikuti urutan tersebut.

```js
assert.match(coffee, /staff scan.*members.*rewards/i)
assert.match(tour, /packages.*booking/i)
assert.match(internal, /payroll.*purchas.*inventory/i)
assert.doesNotMatch(internal, /href=|<img/i)
```

- [ ] Jalankan `npm test` sebelum menyunting konten. Pastikan tes baru mendeteksi alur pengguna yang belum jelas, bukan kegagalan pemuatan berkas. Pertahankan sembilan tes sebelumnya.
- [ ] Perbaiki deskripsi tiga entri di `src/data/galleryProjects.js`. Pertahankan ID `iragacoffe` apa adanya. Jelaskan staf memindai stempel dan anggota memeriksa hadiah, alur paket hingga pemesanan pada `eastlandbalitour`, serta penggajian, pembelian dan stok pada `mahaputra`. Cantumkan hanya teknologi yang tercatat. Periksa panjang teks di balik kartu. Jika perlu detail panjang, simpan tambahan di entri terkait dan tampilkan di HTML tanpa memenuhi kartu.
- [ ] Baca ulang `build/content.js` dan `build/portfolio.jsx`. Pertahankan Kadek Daniswara Bala Pradana, Kadek Daniswara, Daniswara dan Danis sebagai satu identitas. Gunakan istilah software developer, web developer Bali, full-stack, Laravel, React, WordPress, Three.js, AI dan IoT dalam konteks pekerjaan yang relevan. Hindari pengulangan mekanis dan halaman duplikat.
- [ ] Jalankan `npm test`. Periksa HTML kedua halaman, satu H1 per halaman, kanonis, gambar berbagi, Person, enam Service, 21 CreativeWork, 27 tautan bagian di `/llms.txt` dan 2 URL sitemap. **R4** Pastikan tidak ada URL privat, contoh AI fiktif atau tautan kosong.
- [ ] **R1** Buka `/`, `/card`, `/?view=text#portfolio`, `/#iragacoffe` serta `/?view=text#iot-integration`. Ulangi tanpa JS, tanpa WebGL 2 dan dengan modul aplikasi diblokir. Teks dan kontak tetap tersedia. Kartu dan mode teks eksplisit tidak meminta Three.js atau tekstur dunia. URL tak dikenal memberi 404.
- [ ] Minta pembaca menyimpulkan dari HTML saja siapa Danis, lokasi, jasa, contoh nyata, proyek privat dan cara menghubungi. Ulangi untuk `llms.txt`. Koreksi klaim yang ambigu pada sumber tunggal. Simpan hasil uji ulang 01 sebagai dasar B. Untuk rilis tanpa perubahan dunia 3D, langsung lanjut 11–12.

## 04 · Siapkan gerak dan bahan prototipe

**Mulai setelah persetujuan visual.** Gunakan salinan B untuk pratinjau. Buat hanya bahan Entrance pada tahap ini. Aset ruangan lain menunggu hasil tahap 05.

- [ ] Buat `tests/scene-motion.test.mjs` dengan `node:test` dan `node:assert/strict`. Uji `getSceneMotion(tier, reducedMotion)` dari berkas baru `src/utils/sceneMotion.js`. Contoh isi tes `decorative motion follows tier and user preference` berikut menetapkan nilai keluaran.

```js
assert.deepEqual(getSceneMotion('HIGH', false), { leaves: 6, bird: true, animate: true })
assert.deepEqual(getSceneMotion('MEDIUM', false), { leaves: 3, bird: false, animate: true })
const still = { leaves: 0, bird: false, animate: false }
assert.deepEqual(getSceneMotion('LOW', false), still)
assert.deepEqual(getSceneMotion('HIGH', true), still)
assert.deepEqual(getSceneMotion('UNKNOWN', false), still)
```

- [ ] Jalankan `node --test tests/scene-motion.test.mjs` dan pastikan gagal karena fungsi baru belum ada. Implementasikan fungsi murni di atas untuk tier berupa string dan preferensi boolean, lalu ulangi sampai lulus.
- [ ] Di `src/context/PerformanceProvider.jsx`, pantau `matchMedia('(prefers-reduced-motion: reduce)')` dan lepaskan listener saat unmount. Tambahkan `motion` hasil fungsi tadi dan `reducedMotion` pada nilai `usePerformance()`. Pertahankan `tier`, `settings` dan `downgradeTier` yang ada.
- [ ] **R3** Ubah preferensi tanpa memuat ulang halaman, lalu turunkan tier. Verifikasi pengaturan baru berlaku sekali. Kurangi perpindahan kamera panjang untuk reduced motion sambil tetap memanggil penyelesaian navigasi tepat sekali. Pastikan urutan pintu dan transisi kertas tetap bisa selesai.
- [ ] Untuk GPT Image gunakan referensi avatar `public/textures/entrance/avatar_window.webp` dan pohon `public/textures/entrance/tree_sketch.webp`. Arahan gambar ialah pensil grafit di kertas gading, perspektif dan ketebalan garis mengikuti referensi, siluet terbaca di ponsel, tiap bagian terpisah, transparan, tanpa teks, bingkai tambahan atau watermark.
- [ ] Simpan master PNG secara privat. Ekspor `branch.webp`, `leaf.webp`, `bird.webp` dan `wave-arm.webp` di `public/textures/entrance/` hanya untuk lapisan yang akan digunakan. Cek tepi, titik bahu, posisi dahan dan ukuran transfer. Jika lengan berlapis, gunakan pose avatar pengganti yang selaras atau pertahankan avatar lama.

## 05 · Prototipe Entrance yang bisa dimainkan

**Kontrak** — Pertahankan `EntranceDoors({ position, onComplete })` di `canvas/entrance/EntranceDoors.jsx` dan `onComplete={markEntered}` di `canvas/Experience.jsx`. Buat `canvas/entrance/EntranceNature.jsx` dengan komponen `EntranceNature({ motion })` untuk dahan, daun dan burung.

- [ ] Tempatkan dekorasi pada bidang berbeda di sekeliling pohon. Putar ranting pada pangkal, gerakkan daun dengan waktu delta dan jatuh bertahap, lewatkan burung sekali per kunjungan. Gunakan kembali material atau geometri yang sama. Jangan melakukan pembaruan state React per frame.
- [ ] Tambahkan respons lambaian pada `windowAvatarRef` dan penangan jendela yang sudah ada. Sambungkan hover dan ketuk ke aksi yang sama. Batalkan gerak lama sebelum mengulang. Dekorasi tidak menangkap klik yang ditujukan pada pintu.
- [ ] Muat lapisan opsional terpisah dari `initialTextures` dan sinyal siap utama. Tangani kegagalan pemuatan lokal dengan menghilangkan lapisan terkait. Bersihkan tween, listener dan sumber daya yang dimiliki komponen ketika masuk koridor. Jangan membuang tekstur bersama yang masih digunakan.
- [ ] **R2 dan R3** Blokir satu gambar baru, perlambat yang lain, ketuk pintu dua kali lalu ganti orientasi. Ulangi dengan reduced motion dan LOW. Pintu harus dapat dipilih tanpa menunggu dekorasi, `markEntered` terjadi sekali dan tidak ada animasi tertinggal.
- [ ] Bandingkan dengan B memakai 01. Siapkan dua rekaman singkat ukuran desktop dan ponsel serta gambar diam versi minim gerak. Mintakan keputusan Danis untuk melanjutkan, merevisi Entrance atau mempertahankan B. Jangan memproduksi satu set gambar ruangan sebelum pilihan ini jelas.

## 06 · Corridor, peta dan pemulihan navigasi

- [ ] Di `canvas/corridor/CorridorDecorations.jsx` ganti ilustrasi `frame-1` dan `frame-2` memakai `public/textures/corridor/learning.webp` dan `tools.webp` yang disiapkan sesuai tahap 04. Pertahankan urutan offset −10, −25, −40, −55, ID `frame-private-drafts` dan `frame-4` dengan `danis-at-work.webp`. Periksa sambungan segmen sepanjang 80 unit.
- [ ] **R3** Pertahankan klik desktop `InspectableFrame`. Untuk sentuh, bedakan tap dari drag menggunakan perpindahan pointer, batalkan pada `pointercancel`. Sediakan tutup yang jelas, Escape dan pemulihan fokus. Selama inspeksi, jeda gerak koridor. Sesudahnya, pulihkan input dan posisi kamera. Uji saat berganti orientasi dan ketika peta dipilih.
- [ ] **R2** Di `canvas/corridor/DoorSection.jsx` dan `canvas/corridor/RoomInterior.jsx`, uji modul lambat lebih dari 8 detik, gagal dan selesai sesudah pengunjung keluar. Pertahankan kontrak `RoomInterior({ roomId, showRoom, onReady, isExiting })`. Jangan membuka adegan kosong pada batas waktu. Jika jalur lama macet, sediakan kembali ke koridor atau versi teks, batalkan timer lama dan abaikan sinyal dari ruangan yang sudah ditinggalkan.
- [ ] Uji jalan manual dan teleportasi melalui peta ke setiap ruangan lalu keluar. Periksa `src/components/dom/PaperTransition.jsx` dan `src/hooks/useInfiniteCamera.js` bila gulir terkunci. Uji data tersimpan dengan 4 rahasia, temukan satu lagi, pastikan Blueprint dan Draft Room terbuka, lalu ulangi penemuan yang sama tanpa menambah hitungan.

## 07 · Gallery sebagai jalur menuju bukti kerja

- [ ] Pertahankan 13 entri dan `ProjectCard` di `canvas/rooms/Gallery/GalleryRoom.jsx`. Pakai `front`, `painted`, `techStack`, `description` dan `url` dari data saat ini. Jaga pemisahan tekstur dengan `PaperMaterial.jsx` dan `usePaintMaterial.js` yang sudah ada.
- [ ] Tampilkan tiga jalan pintas studi kasus dari kartu terpilih ke `/?view=text#iragacoffe`, `/?view=text#eastlandbalitour` dan `/?view=text#mahaputra`. Bedakan aksi membaca deskripsi internal dari membuka situs proyek. Pertahankan akses kembali ke pengalaman 3D.
- [ ] **R4** Uji seluruh kartu pada klik dan sentuh. Hanya URL berprotokol HTTPS yang boleh membuka proyek eksternal. Mahaputra tetap PRIVATE dengan akses ke deskripsi publik. Tidak ada tautan keluar dari artikelnya. Periksa teks terpanjang, putar balik, gulir, fokus dan tampilan layar sempit.
- [ ] Ulangi `npm test`. Cocokkan ID, judul, teknologi dan deskripsi dengan artikel HTML. Simulasikan gambar tidak tersedia dan pertahankan judul serta jalur membaca karya.

## 08 · Studio sebagai ruang eksperimen

- [ ] Di `canvas/rooms/Studio/StudioRoom.jsx` pertahankan `CONTENT_DATA`, `PLATFORM_CONFIG`, putaran menara, delapan monitor dan terminal rahasia. Tambahkan meja, Arduino dan robot kecil menggunakan `public/textures/studio/desk.webp` sebagai dekorasi terpisah. Jangan menutupi area drag.
- [ ] Pasang aksi pada penanda AI dan papan IoT menuju `/?view=text#ai-integration` dan `/?view=text#iot-integration`. Pakai label yang menjelaskan layanan. Jangan membuat catatan proyek, hasil model atau panggilan API baru.
- [ ] Periksa `canvas/rooms/Studio/FloatingCodeParticles.jsx`. Uji sumber simbol eksternal diblokir, tingkat LOW dan preferensi minim gerak. Monitor tetap bisa dipilih. Uji tap, drag, buka–tutup dan keluar saat menara masih berputar.

## 09 · About sebagai cerita yang bisa dibaca

- [ ] Pertahankan `AWARDS_DATA` di `canvas/rooms/About/InfiniteSkyManager.jsx`. Pakai fakta dari `origin`, `competitor` dan `realworld` untuk sketsa kelas 6, LKS kota dan provinsi Bali, lalu pengalaman SMK dan bidang kerja sekarang. Gunakan ulang ilustrasi belajar dan tambahkan `public/textures/about/img/competition.webp` bila diperlukan.
- [ ] Sediakan ringkasan perjalanan yang sama pada versi teks. Jika perlu berbagi isi, pindahkan hanya teks ringkas yang digunakan kedua jalur ke `src/data/profile.js`. Jangan mengimpor kode Three.js ke halaman statis. Tambahkan tes di `tests/portfolio.test.mjs` untuk fakta kelas 6, LKS dan SMK di HTML sebelum menyambungkan ringkasan. Pastikan tes gagal terlebih dahulu dan lulus sesudahnya.
- [ ] Di `canvas/rooms/About/AboutRoom.jsx`, `PaperAirplane.jsx` dan `SkyChunk.jsx` uji dua siklus 120 unit maju dan mundur. Pastikan teks tidak berkedip atau berulang di batas siklus. Cek versi minim gerak, serta rahasia pesawat, avatar dan IoT.

## 10 · Contact dan konfirmasi pesan

- [ ] Siapkan simulasi permintaan Web3Forms di pengujian lokal sebelum membuka formulir. Blokir lalu lintas keluar ke layanan asli. Pakai data sintetis. Catat jumlah permintaan dan panggilan `onSend` saja.
- [ ] **R5** Uji validasi kosong, klik ganda saat pending, HTTP gagal, respons `success: false`, respons rusak, koneksi putus dan satu sukses. Hasil yang diharapkan berurutan adalah nol permintaan untuk input invalid, satu permintaan saat klik ganda, nol konfirmasi saat gagal dan satu konfirmasi saat berhasil.
- [ ] Di `canvas/rooms/Contact/MessagePaper.jsx`, pertahankan validasi dan cegah pengiriman selama pending. Sukses memerlukan `response.ok && result.success === true`. Tampilkan kesalahan yang bisa ditindaklanjuti, pertahankan isian pada kegagalan dan bersihkan hanya setelah sukses. Jangan mencatat isi pesan atau alamat pengirim.
- [ ] Di `canvas/rooms/Contact/ContactRoom.jsx` pertahankan efek pencapaian pada `onSend`. Jalankan satu animasi botol dari `public/textures/contact/bottle.webp` mengikuti arah ombak sesudah sukses. Hentikan ketika keluar. Konfirmasi tetap terbaca jika botol tidak tersedia atau animasi dimatikan.
- [ ] Uji papan ketik virtual, fokus, coba lagi, keluar saat pending dan kembali. Periksa `SocialBarrel.jsx` serta kartu kontak. Pastikan empat kanal publik tetap tersedia tanpa membuka formulir atau mengirim pesan sungguhan.

## 11 · Audit kandidat dan keputusan siap rilis

Jalankan bagian ini untuk B dan kembali untuk versi visual. Pada B, uji perilaku lama setiap area dan lewati efek baru yang belum dibuat.

- [ ] Jalankan `npm run lint`, `npm test`, `npm audit` dan `git diff --check`. Periksa hasil tiap perintah. Catat temuan dependensi beserta dampak dan tindakannya. Jangan gunakan pembaruan paksa. Tinjau diff dan berkas baru satu per satu untuk kode mati, log, data privat, kunci, perubahan sampingan dan aset berlebih.
- [ ] Jalankan `npm run preview` dari build terakhir. Uji matriks berikut. Beri status lulus, gagal atau belum diuji beserta alasan dan bukti. Perbaiki kegagalan dalam lingkupnya lalu ulangi skenario terkait dan pemeriksaan dasar.
- [ ] Ulangi pengukuran 01. Untuk B bandingkan dengan A. Untuk kandidat visual bandingkan dengan B di perangkat yang sama. Periksa kedua titik transfer dan waktu siap, lalu FPS, aktivitas ketika tab tidak aktif dan pemakaian memori setelah lima siklus. Jika melewati anggaran, kurangi efek per tier dan ukur ulang. Bila masih gagal, kembalikan efek lama untuk tier tersebut. Catat keterbatasan perangkat nyata secara eksplisit.
- [ ] Buat ringkasan rilis berisi revisi, area berubah, bukti layar, hasil sebelum dan sesudah, tes gagal atau tertunda, risiko privasi, penanggung jawab rilis dan identitas versi stabil untuk pemulihan. Tahan perluasan visual bila perangkat acuan belum diuji.

| Skenario | Kriteria penerimaan |
| --- | --- |
| Desktop dan sentuh | 1366 × 768, 390 × 844, lebar 320 px, lanskap, zoom 200% pada konten HTML. Tidak ada kontrol terpotong. Peta, scroll, drag, tombol kembali dan pintu keluar bekerja. |
| Aksesibilitas | Tab dan Enter dari awal membuka teks. Fokus terlihat dan kembali setelah detail ditutup. Pembaca layar menjangkau nama, layanan, artikel dan kontak. Preferensi gerak bisa berubah tanpa reload. |
| Navigasi dan daya tahan | Kunjungi Gallery → Studio → About → Contact lewat peta dan manual. Ulangi sambil memutus satu aset, menunda modul dan menutup overlay. Tidak ada layar gelap permanen atau listener berlipat. |
| Data lokal | Uji kunjungan baru dan kunjungan ulang. Preferensi audio serta progres tetap konsisten. Lima dari tujuh rahasia membuka Blueprint dan Draft Room. |
| Teks dan kartu | Ulangi R1 dan R4. Uji `/card` dengan berbagi native, pembatalan, clipboard dan akses tanpa skrip. Pastikan tujuan tautan benar tanpa mengirim pesan. |
| Keamanan dan kontak | Ulangi R5 dengan simulasi. Tinjau validasi URL, data yang masuk JSON-LD, teks pengguna, keluaran build dan permintaan jaringan. Tidak ada data pribadi baru di log, aset atau analitik. |
| Render dan perangkat | Periksa Chrome dan Firefox di desktop, Chrome di Android serta Safari di iPhone bila tersedia. Bandingkan tangkapan dengan versi acuan. Catat browser yang tidak dapat diuji. |

## 12 · Pratinjau, publikasi, pemantauan dan pemulihan

- [ ] Ketika publikasi pratinjau diizinkan, buat deploy Vercel dari revisi yang lolos 11. Gunakan proyek yang sudah terhubung. Jaga agar pratinjau tidak diindeks. Verifikasi kandidat tetap mengacu ke domain produksi dan tidak mengubah DNS atau domain aktif.
- [ ] Uji URL langsung serta refresh `/`, `/card`, `/?view=text#portfolio`, `/#iragacoffe`, `/robots.txt`, `/sitemap.xml`, `/llms.txt` dan `/og-image.webp`. Pastikan berkas ada, konten sesuai, rute hilang memberi HTTP 404 dan aset ruangan dapat diunduh. Periksa perbedaan konfigurasi pratinjau dan produksi.
- [ ] Tunjukkan pratinjau serta ringkasan rilis kepada Danis. Catat URL dan ID deployment stabil terakhir yang aman. Setelah persetujuan, promosikan kandidat yang sama dan ulangi pemeriksaan URL. Pastikan `daniswara.cv` menuju `www.daniswara.cv`, jalur serta parameter tetap benar, dan produksi tidak mewarisi blokir indeks pratinjau.
- [ ] **Saat rilis dan 24 jam pertama**, cek pemuatan pintu, empat ruangan, tautan kontak, status HTTP, kesalahan JavaScript dan permintaan aset menggunakan data yang sudah tersedia. Jangan mengirim pesan nyata atau memasang pelacak baru. Bila akses pemantauan terbatas, catat apa yang diperiksa manual.
- [ ] **Jika terjadi regresi kritis**, hentikan promosi. Jika sudah tayang, pulihkan deployment aman sebelumnya di Vercel sesuai kewenangan rilis. Pemicu mencakup pintu terkunci, profil atau kontak tidak dapat dipakai, URL utama tidak terindeks akibat konfigurasi, pengiriman ganda dan kebocoran informasi. Untuk materi privat, pastikan versi pemulihan juga bersih dan periksa salinan di cache serta URL lama. Verifikasi ulang halaman utama, teks, kartu, satu ruangan dan jalur yang gagal sebelum menutup insiden.
- [ ] **Setelah 7 dan 28 hari**, bila akses Search Console tersedia, periksa kedua kanonis, sitemap, status indeks, impresi dan klik. Pisahkan pencarian nama lengkap, Kadek Daniswara, Daniswara, serta software developer Bali dan kelompok layanan. Bandingkan dengan rentang sebelumnya yang sama panjang jika ada data. Tandai sampel kecil atau data yang belum tersedia.
- [ ] Ulangi uji di bawah setelah rilis dan pada hari ke-28. Lengkapi catatan hasil dengan tanggal, bahasa, platform, URL yang dikutip, kesalahan faktual dan langkah koreksi berikutnya. Bila Gemini tidak tersedia, catat hanya pemeriksaan isi sumber. Tidak ada target peringkat atau jaminan dikutip AI.

### Uji penemuan dan ringkasan

**Penemuan tanpa memberi URL** — Uji tiap frasa secara terpisah di Google dan Gemini bila tersedia. Catat apakah Danis ditemukan, apakah orangnya tepat dan apakah domain resmi dikutip. Frasa berikut merupakan hipotesis pencarian, belum ada bukti volume pencariannya.

| Kelompok | Frasa untuk diuji satu per satu |
| --- | --- |
| Identitas | `Kadek Daniswara Bala Pradana` · `Kadek Daniswara` · `Daniswara` · `Danis software developer Bali` |
| Pekerjaan | `software developer Bali` · `full stack developer Laravel React Bali` · `jasa website bisnis Badung` · `interactive 3D web developer Bali` |
| Bukti dan layanan | `Danis Iraga Coffee` · `Daniswara dashboard Mahaputra` · `Daniswara integrasi AI` · `Daniswara IoT developer` |

**Pemahaman setelah diberi URL** — Berikan URL profil publik dalam sesi baru dan gunakan pertanyaan berikut. Cocokkan setiap jawaban dengan HTML. Tandai tiap kelompok fakta sebagai tepat, kurang lengkap atau keliru. Jangan menilai hasil ini sebagai bukti situs ditemukan melalui pencarian.

> Berdasarkan halaman ini, siapa Kadek Daniswara Bala Pradana, apa nama lain dan lokasinya, apa enam jasanya, tiga contoh karyanya dan cara menghubunginya? Bedakan layanan, eksperimen pribadi dan proyek privat. Tunjukkan sumber setiap jawaban dan nyatakan jika informasinya tidak tersedia.

**Kriteria selesai** — Versi yang dipilih Danis lolos pemeriksaan yang berlaku, bukti dan keterbatasannya tercatat, jalur pemulihan terverifikasi, dan hasil pengamatan pascarilis dibedakan dari pekerjaan yang masih terjadwal. Jika rilis dasar saja yang dipilih, tahap visual tetap tercatat sebagai konsep.
