# Danis Portfolio 2.0 · A Developer’s Sketchbook World

**Usulan desain, 12 Desember 2026** · [Rencana kerja dan pengujian](implementation-plan.md)

Seseorang membuka tautan Danis dari ponsel. Dalam versi teks ia langsung bisa mengenali Danis, melihat contoh kerja yang sesuai dan memilih cara menghubungi. Saat punya waktu, ia bisa masuk ke dunia sketsa untuk mengenal orang di balik proyek itu. Kedua jalur menceritakan orang dan pekerjaan yang sama.

**Keputusan untuk versi aktif** — Pertahankan tampilan, navigasi, nama ruangan dan alamat saat ini. Pembersihan kode, optimasi dan peningkatan informasi bisa dirilis sendiri setelah diuji. Semua ide visual di bawah merupakan konsep untuk pratinjau terpisah. Dokumen ini belum memberi izin mengganti tampilan, membuat aset atau menerbitkan situs.

## Arah yang disarankan

Ada tiga pilihan. Memperbaiki informasi dan performa saja paling rendah risikonya serta memenuhi keputusan mempertahankan tampilan. Merombak enam area sekaligus memudahkan penyeragaman seni, tetapi kesalahan skala, kamera dan biaya tekstur baru terlihat terlambat. Rekomendasiku adalah menyelesaikan perbaikan dasar secara mandiri, lalu menguji **satu adegan Entrance** jika konsep visual disetujui. Bandingkan dengan versi lama di perangkat yang sama. Danis bisa mempertahankan versi lama, meminta revisi atau melanjutkan per area.

Untuk pratinjau gunakan build terpisah dari versi yang telah lolos pemeriksaan dasar. Tidak perlu sakelar publik, URL indeks baru, penggantian mesin 3D atau perombakan total. Setiap ruangan tetap dapat dibuka ketika area berikutnya belum dikerjakan.

## Apa yang didapat pengunjung

- **Calon klien** bisa memilih layanan, melihat contoh yang sesuai, lalu membuka WhatsApp atau Telegram. GitHub dan Instagram tetap tersedia di kartu kontak.
- **Perekrut** bisa membaca tiga studi kasus singkat, melihat teknologi yang digunakan dan membedakan proyek publik dari sistem internal.
- **Penjelajah** bisa masuk dari pintu utama, memakai peta untuk melompat ke ruangan, keluar kembali dan menemukan rahasia tanpa mengunci informasi penting.
- **Pembaca teks dan mesin pencari** mendapat profil dan karya yang sama dari HTML hasil build, termasuk ketika JavaScript atau WebGL 2 tidak tersedia.

## Identitas dan bukti kerja

Nama utama untuk pencarian dan berbagi adalah **Kadek Daniswara Bala Pradana**. Kadek Daniswara, Daniswara dan Danis merujuk pada orang yang sama. Pertahankan Danis di antarmuka, peran *Creative Software Engineer*, deskripsi *software developer* serta lokasi Badung, Bali, Indonesia. Gunakan variasi nama secara alami dalam profil, metadata dan identitas terstruktur. Hindari daftar kata kunci, halaman nama duplikat dan tautan profil yang belum dikonfirmasi.

Contoh ringkasan yang harus bisa disimpulkan orang setelah membaca satu halaman

> Kadek Daniswara Bala Pradana, dikenal sebagai Danis, adalah software developer dari Badung, Bali. Ia membuat website bisnis, aplikasi web khusus, dashboard operasional dan pengalaman web 3D. Ia juga menawarkan integrasi AI dan IoT. Karyanya mencakup sistem keanggotaan Iraga Coffee dan dashboard internal Mahaputra Sejahtera.

| Kebutuhan pencarian | Bukti atau informasi yang ditampilkan |
| --- | --- |
| Website bisnis, web developer Bali, WordPress | Eastland Bali Tour menggabungkan paket, panduan destinasi dan opsi pemesanan dengan WordPress dan Elementor. |
| Aplikasi web, full-stack developer, Laravel dan React | Iraga Coffee menghubungkan akun pelanggan dengan pemindai stempel yang digunakan staf. |
| Dashboard operasional, software internal | Mahaputra Sejahtera mencakup karyawan, penggajian, pembelian dan stok. Hanya deskripsi publik yang boleh tampil. |
| Website 3D, Three.js, WebGL | Pengunjung dapat mencoba portofolio ini dan melihat cara ruang serta navigasinya bekerja. |
| Integrasi AI | Jelaskan layanan dan contoh kebutuhan calon klien. Cantumkan studi kasus hanya jika ada bukti proyek yang disetujui. |
| Integrasi IoT dan embedded systems | Jelaskan alur data perangkat ke aplikasi serta minat pada Arduino, ESP dan Raspberry Pi. Bedakan ilustrasi dari pekerjaan klien. |

Gunakan 13 entri Gallery dan 8 entri Studio yang ada. Tiga contoh pertama mendapat penjelasan tambahan berupa kebutuhan, fitur yang dibuat dan teknologi yang terkonfirmasi. Gunakan ID yang sama di tampilan 3D, HTML, data terstruktur dan tautan berbagi. Jangan mengarang metrik, lama pengalaman, klien, penghargaan atau layar aplikasi privat.

**Batas publikasi** — Untuk sistem privat, gunakan deskripsi publik dan sampul netral. Gambar lama hanya boleh dipakai jika memang disetujui untuk publik dan bebas data sensitif. Periksa juga gambar versi berwarna, salinan di About dan berkas lepas yang masih terkirim lewat folder publik. Jika statusnya meragukan, jangan sertakan gambar tersebut dalam kandidat rilis. Simpan sumber di lokasi privat tanpa menghapus karya asli. Keputusan ini tidak mengubah situs aktif saat penyusunan rencana.

**Alamat dan akses** — https://www.daniswara.cv/ dan https://www.daniswara.cv/card adalah dua URL kanonis. Pertahankan jalur teks `/?view=text#portfolio`, tautan seperti `/#iragacoffe`, opsi *Profile & services* dan akses keyboard. Gunakan HTML untuk informasi utama. JSON-LD menghubungkan satu orang dengan jasa dan proyek. `/llms.txt` menjadi salinan ringkas dari data publik yang sama. Ukur keberhasilan dengan ketepatan informasi yang bisa diambil dari halaman. Posisi Google atau kalimat yang dipilih Gemini berada di luar kendali situs.

## Perjalanan visual untuk pratinjau

Pertahankan kertas terang `#f7f7f3`, grafit `#17191d`, aksen biru `#315fbe`, Cabin Sketch, Rubik Scribble dan Inter. Pakai garis pensil yang sedikit tidak rata, perspektif konsisten dan ruang kosong di sekitar objek yang bisa dipilih. Pertahankan bahasa antarmuka dan ringkasan Indonesia serta Inggris yang ada.

| Area | Pengalaman yang diusulkan | Perilaku ketika efek dimatikan |
| --- | --- | --- |
| Entrance | Pohon tetap berakar. Ranting bergerak halus, beberapa daun turun dan seekor burung melintas sekali. Saat jendela disentuh atau disorot, Danis melambaikan tangan. Pintu bisa segera dibuka. | Pohon dan avatar asli tetap terlihat. Pintu, peta sesuai tahapnya dan jalur teks tetap berfungsi. |
| Corridor | Bingkai pertama dan kedua memuat sketsa perjalanan belajar serta alat kerja. Pertahankan bingkai rahasia ketiga dan ilustrasi Danis bekerja di bingkai keempat. Pengunjung melihat detail tanpa terseret kamera. | Pada layar sentuh, ketuk untuk melihat detail dan tutup untuk kembali. Geser tetap menggerakkan koridor. Informasi penting juga ada di teks. |
| Gallery | Balik kartu untuk melihat peran fitur, teknologi dan tautan yang diizinkan. Tiga karya pilihan punya tautan langsung ke studi kasus di versi teks. Pakai pratinjau proyek asli. | Kartu tetap bisa dipilih tanpa hover. Karya privat bertanda PRIVATE dan tidak mengarah ke situs luar. |
| Studio | Pertahankan menara monitor yang bisa diputar. Tambahkan meja sketsa, papan Arduino dan robot kecil sebagai penanda eksperimen. Pilihan AI dan IoT membuka deskripsi layanan. | Delapan eksperimen serta terminal rahasia tetap tersedia tanpa gerakan dekoratif. Tidak ada layanan AI langsung atau perangkat fisik yang dihubungkan. |
| About | Pesawat kertas melewati ilustrasi awal belajar saat SD, kompetisi LKS Web Technologies dan pengalaman di SMK, lalu bidang yang ditekuni sekarang. Pakai urutan fakta yang ada. | Pembaca bisa memperoleh cerita dari teks. Tidak perlu mengejar objek bergerak untuk membacanya. |
| Contact | Pertahankan pantai Bali, ombak, mercusuar, kapal dan formulir. Botol membawa pesan ke laut satu kali sesudah server mengonfirmasi pengiriman. | Status teks tetap langsung terlihat. Jika gagal, pertahankan isian, tawarkan coba lagi dan sediakan tautan kontak. |

Pertahankan tujuh rahasia dan progres tersimpan. Lima penemuan berbeda membuka Blueprint dan akses Draft Room. Jangan menambah syarat untuk membuka karya, kontak atau profil.

## Produksi aset

Gunakan GPT Image untuk ilustrasi orisinal setelah arah visual disetujui. Gunakan avatar yang ada sebagai referensi identitas dan satu adegan lama sebagai acuan ketebalan garis. Pisahkan bagian yang perlu berputar, beri latar transparan, sisakan ruang di sekitar engsel dan uji tepi di atas kertas terang. Teks, ikon merek dan cuplikan aplikasi memakai sumber asli.

| Urutan | Bahan yang dibuat ketika diperlukan | Pemakaian ulang |
| --- | --- | --- |
| Prototipe | Ranting, daun, siluet burung dan pose lengan yang cocok dengan avatar | Gunakan pohon dan jendela lama sebagai dasar. Hilangkan lapisan yang tampak bertumpuk. |
| Koridor dan About | Dua ilustrasi perjalanan belajar dan alat kerja, lalu vinyet kompetisi | Pakai ulang karya di bingkai dan cerita jika sudut pandangnya cocok. |
| Studio dan Contact | Sketsa meja dengan papan dan robot, botol tampak samping | Pakai monitor, lautan dan perahu lama. Gallery memakai gambar proyek yang ada. |

Simpan PNG master dan catatan referensi di luar aset publik. Ekspor WebP sesuai ukuran tampilan dan ukur ukuran berkas juga memori setelah dekode. GPT Image menyediakan gambar. Three.js menempatkan objek, mengatur kedalaman dan titik putar. GSAP menangani transisi terarah. Hindari meregangkan satu gambar untuk meniru gerak tubuh. Jika aset gagal dimuat, hilangkan lapisan opsional dan teruskan interaksi.

## Batas uji yang diusulkan

- Tentukan angka dasar dari build lokal yang sekarang, lalu ulangi setelah optimasi. Bandingkan prototipe dengan versi dasar yang telah dioptimalkan. Untuk setiap skenario, gunakan median tiga kali uji dengan cache kosong, browser, perangkat, jaringan dan konfigurasi analitik yang sama.
- Ukur sampai pintu dapat dipilih dan ulangi pencatatan pada lima detik berikutnya tanpa input. Batasi kenaikan transfer kumulatif di kedua titik hingga **300 KiB desktop dan 150 KiB ponsel**. Target waktu sampai interaktif maksimal **10% lebih lama** dari versi dasar. Jangan muat kode atau gambar empat ruangan sebelum dibutuhkan.
- Uji gerak selama 30 detik di perangkat nyata. Target median **55 FPS desktop dan 30 FPS ponsel**. Jika versi dasar sudah di bawah target, prioritaskan perbaikan dan pertahankan tampilan lama di kelas perangkat itu. Jangan menyimpulkan kelancaran perangkat nyata dari simulasi.
- Sebelum mengukur, tetapkan satu laptop GPU terintegrasi 60 Hz dengan Chrome dan satu Android kelas menengah 60 Hz dengan Chrome sebagai acuan. Catat model, GPU, versi sistem dan browser, resolusi, DPR dan tier aktual. Gunakan pasangan yang sama untuk semua kandidat. Safari iPhone mendapat uji interaksi jika perangkat tersedia. Bila satu perangkat gagal, turunkan efek pada tier yang terdampak dan ukur ulang. Bila tetap gagal, pertahankan efek lama pada tier itu. Tanpa pengukuran fisik, laporkan hasil sebagai pratinjau yang belum terverifikasi.
- HIGH memuat maksimal enam daun dan satu lintasan burung. MEDIUM memuat tiga daun tanpa burung. LOW atau preferensi pengurangan gerak mematikan dekorasi bergerak baru. Saat preferensi berubah, hentikan animasi terkait dan pulihkan kondisi stabil. Kurangi transisi kamera tanpa melewatkan perubahan status atau memutus navigasi.
- `/card` tetap HTML ringan dengan skrip berbagi kecil. Versi teks dan kartu tidak mengunduh Three.js atau tekstur dunia. Cek fokus terlihat, zoom, pembaca layar, sentuh, orientasi, koneksi lambat dan kegagalan WebGL.

## Keputusan rilis

**Dasar** bisa dievaluasi dan diterbitkan mandiri setelah data, performa, aksesibilitas dan tampilan lama lolos uji. **Prototipe** memerlukan penilaian Danis terhadap identitas avatar, keterbacaan pintu serta kenyamanan gerak di desktop dan ponsel. Bila belum cocok, hentikan perluasan visual dan pertahankan hasil perbaikan dasar.

**Versi lengkap** baru layak diajukan setelah seluruh ruangan dapat dimasuki dan ditinggalkan, jalur kontak teruji tanpa pesan nyata, bukti SEO konsisten dan batas performa terpenuhi. Simpan versi produksi sebelumnya untuk pemulihan. Rilis publik dan pemeriksaan pascarilis mengikuti [langkah kerja](implementation-plan.md).
