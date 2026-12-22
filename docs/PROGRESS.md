# Studio Imam · progres

Edit melalui MCP Blender Lab di jendela aktif. Periksa lokasi berkas dan suntingan pengguna sebelum melanjutkan. Ekspor CP-26 memakai `studio/Studio-Imam-26.blend`. Baca DESIGN-3D.md dan INTERACTIONS.md untuk arah desain.

- CP-00 · Hash salinan Blender cocok. Arsip kode dan aset awal disimpan di studio/checkpoints. Tahap berikutnya ialah komposisi, model dan ekspor dari sesi aktif.
- CP-01 · Meja, jam, lanskap dan buku dipisahkan dari interior dalam sesi aktif. Backup komposisi tersimpan. Lanjut ke perangkat.
- CP-02 · Perangkat, rak sertifikat dan kursi sudah diganti di koleksi aktif. Pratinjau pertama ada di studio/renders/revision/stage1.png. Berikutnya bahan, cahaya dan ekspor.
- CP-03 · Bahan serat kayu, UV, pencahayaan dan koreksi siluet tersimpan di sesi aktif. Cek stage2.png dan day.png.
- CP-04 · Tutup ujung kabel dan mesh kursi. GLB mentah dari 41 mesh, 78.716 segitiga, nol tepi terbuka. Render sudut di studio/renders/revision. Tahap selanjutnya mengintegrasikan tur di web.
- CP-05 · Kamera ortografis, gerakan objek, tekstur data, gestur dan suara opsional tersedia. GLB terkompresi 1.833.440 byte. Tahap selanjutnya menyatukan tampilan dan navigasi.
- CP-06 · Satu ruang menggantikan halaman berkolom. Tautan proyek, dialog studi kasus, pencarian arsip, CV, kontak dan zoom sertifikat memakai data yang sama.
- CP-07 · Panel Studio 3D di CMS mengatur sumber, urutan, tampilan, kamera, cahaya dan suara. Pratinjau membaca draf lokal dan tidak menerbitkannya. Uji aksesibilitas awal mendeteksi label tombol yang perlu diperbaiki.
- CP-08 · Pratinjau CMS diuji dengan data lokal. Nama aksesibel, posisi garis, poster ganda dan titik laci diperbaiki. Lima tes studio mencakup ekspor, aset, pengaturan CMS dan koleksi kosong.
- CP-09 · Pemeriksaan responsif mencakup 14 sudut pada 12 ukuran layar. Gestur, alih bahasa, mode malam, daftar objek, pencarian, studi kasus, zoom dan kehilangan konteks WebGL diuji di Chrome. Jalur aktif dikonfirmasi melalui MCP. Berkas tersimpan dan objek aktif Chair.
- CP-10 · Gambar berbagi dan beranda proyek diperbarui dari Chrome. Panduan studio dan CMS mengikuti tur satu layar. Uji sentuh mengonfirmasi pemilihan proyek bertahan sesudah ganti bahasa.
- CP-11 · Audit visual di anti-slop/perbaikan-004-2026-12-19.md. Axe tidak melaporkan pelanggaran pada pemeriksaan ulang. Kelima PDF CV dan penanganan rute admin serta proyek berhasil diuji. Publikasi draf CMS tidak dijalankan.
- CP-12 · Build produksi dan lint berhasil. Semua 28 tes lulus. Uji produksi lokal mengonfirmasi lima PDF, pembukaan proyek melalui URL, pengalihan autentikasi admin dan aksesibilitas zoom. Server pengembangan tersedia di http://127.0.0.1:3000 selama proses berjalan. Arsip sumber, model, aset dan dokumen tersimpan di studio/checkpoints/CP-12.zip.

- CP-13 · Tipografi dan naskah tur diperbarui untuk bahasa Indonesia dan Inggris. Build, lint dan 30 tes lulus. Pemeriksaan regresi mencakup 168 kombinasi layar dan kamera. Pratinjau desain ada di studio/renders/pilihan/index.html dan studio/renders/Pilihan-Studio.zip. Empat pilihan layer, tiga sampel musik dan empat judul profil diuji di Chrome melalui berkas lokal dan server pratinjau. Opsi C masih berupa simulasi. Data CMS dan sesi Blender tidak diubah.

- CP-14 · Pilihan B, Jendela Sore dan R4 diterapkan lokal. Tur mempunyai sembilan titik utama dan lima objek tambahan. Kartu B+ dapat dicoba pada laci, sertifikat dan CV melalui `/?layer=hybrid#portofolio`. Periksa docs/INTERACTIONS.md untuk opsi CMS dan navigasi.
- Pemutar vertikal dibuat di sesi Blender aktif melalui MCP. Mesin lama disimpan di koleksi tersembunyi Archive - Test bench. Sumber utama tetap studio/Studio-Imam.blend. Ekspor menghasilkan 41 mesh, 88.292 segitiga, 0 tepi terbuka dan 17 tampilan cadangan. Arsip awal tersedia di studio/checkpoints/CP-14-awal.zip.

## Catatan serah terima

Kedua judul lama dipetakan ke R4 saat membaca data lama. Judul lain yang dimasukkan dari CMS tetap dipakai. Galeri KPR masih memuat gambar Tedja dari CMS, dengan sampul miniatur rumah. Data produksi tidak ditulis. Lihat docs/INTERACTIONS.md untuk editor dan studio/DIRECTION.md sebelum mengedit lagi melalui MCP. Arsip lokal tidak menyertakan kredensial atau basis data CMS.

- CP-15 · Sesi aktif diamankan di `studio/checkpoints/CP-15-before.blend`, lalu disimpan dalam versi baru `studio/Studio-Imam-15.blend`. Ekspor memakai 51 mesh dan 111.440 segitiga. Ada 18 WebP cadangan. Saat koneksi diperiksa lagi pada 21 Desember, Blender membuka versi sebelumnya. Cocokkan sesi dengan sumber ekspor sebelum menyunting lagi.
- Kartu, akses cepat, peran CV, empat suasana, audio, gerakan, pemetaan proyek dan pratinjau draf sudah diperbarui. Lihat `anti-slop/perbaikan-005-2026-12-21.md`. Migrasi Supabase disiapkan terpisah dari publikasi. Hiasan hobi masih berupa usulan.

- CP-16 · Kamera kembali memakai kurva CP-14 untuk guliran, usapan, klik dan tombol. Guliran awal menunggu kamera siap, perubahan ukuran memperbarui tujuan, dan pembalikan arah dimulai dari posisi yang terlihat. Jeda dan pengurangan gerak tetap dihormati. WebGL yang pulih mengaktifkan kembali studio. Model Blender tidak berubah.
- Pemeriksaan Chrome mencakup pemuatan GLB yang ditunda, roda mouse, Page Down, pembalikan arah, usapan di emulasi ponsel, perubahan ukuran, jeda serta kehilangan dan pemulihan WebGL. Bukti lokal di `studio/renders/camera/`. Build, lint, dan 37 tes lulus. Ketika akselerasi grafis tidak tersedia, laju gambar dapat turun. Tanpa WebGL, situs hanya dapat menampilkan sudut statis.

- CP-17 · Berkas aktif `studio/Studio-Imam-17.blend` disimpan melalui MCP Blender Lab. Versi lama disimpan terpisah. Hasil ekspor memuat 60 mesh, 119.260 segitiga, tanpa tepi terbuka. GLB terkompresi berukuran 2.968.936 byte.
- Proyektor menampilkan media CMS. Ruang tidak bergoyang saat kursor bergerak. Rak keahlian memakai lima modul yang dapat digunakan ulang. Ada album foto, hiasan pribadi, pemutar dengan playlist, dan kontrol kualitas tampilan.
- Pengujian Chrome dan Brave meliputi gerakan kamera, layar ponsel, kontrol audio dan tampilan tanpa WebGL. Pratinjau CMS diuji dengan enam kategori aktif serta proyek tanpa gambar. Riwayat privat dan pemulihan draf telah diperiksa tanpa menerbitkan draf. Bukti pengujian lokal ada di `studio/renders/brave/`.


- CP-18 · Berkas aktif `studio/Studio-Imam-18.blend` melalui MCP Blender Lab. Cadangan `studio/checkpoints/CP18-start.blend`. Ekspor web 65 mesh, 136.708 segitiga, tanpa tepi terbuka, GLB terkompresi 3.512.092 byte.
- Koleksi 3D berisi sebelas benda. Empat buku, poster dan stiker memakai tekstur yang bisa diganti. Jam Nixie mengikuti waktu perangkat. Papan pengalaman memakai dua ilustrasi sementara. Album dan gambar papan dapat diatur dari CMS tanpa mengubah model. Playlist juga memuat dua video YouTube yang dipilih pengunjung.
- Pratinjau Chrome dan Brave mencakup gerakan kamera, layar sempit, pemutar video, jam, album, penggantian gambar draf dan penyembunyian buku. Tidak ada draf uji yang diterbitkan.

- CP-19 · Laba-laba Earth-42 dari referensi pengguna dan balok gantungan di pojok kiri. Versi CP-18 tersimpan terpisah. Ekspor awal dari `studio/Studio-Imam-19.blend` melalui MCP Blender Lab, 67 mesh, 148.018 segitiga, tanpa tepi terbuka, GLB 3.687.100 byte. Periksa perubahan yang belum disimpan di sesi aktif sebelum mengekspor lagi.
- CP-20 · Salinan sesi sebelum revisi disimpan di `studio/checkpoints/CP20-active.blend`. Toga, tugas akhir dan ijazah menggantikan kalender. Earth-42 menggantung tepat di atas monitor. Koran, topeng, dan jam ditempatkan di atas printer. Pelontar jaring memadukan tiga foto referensi. Album dapat dibalik, koran membaca data terbitan, dan dua MP3 pengguna masuk ke pemutar bawaan. Detail tampilan jauh dan dekat tersimpan dalam satu GLB. Lihat INTERACTIONS.md.
- CP-21 · Sesi aktif dicadangkan di `studio/checkpoints/CP21-active.blend`. Topeng kain, jam berbentuk gelang dan Rumah Gadang diperbarui berdasarkan enam referensi pengguna. Label Cinematik mempertahankan efek dan preferensi sebelumnya. Ekspor dari Blender Lab memiliki 75 mesh dan 148.328 segitiga tanpa tepi terbuka. Pratinjau ada di `studio/renders/revision/Props21.png` dan `studio/renders/revision/Gadang21.png`.

- CP-22 · Sesi aktif dicadangkan dalam `studio/checkpoints/CP22-active.blend` dan `studio/checkpoints/CP22-first-pass.blend`. Koleksi After Hours 22 berisi jersey, syal, bola, trofi, tiket Camp Nou, stiker, buku, rak, cangkir, kabel dan tirai. Blender Lab mengekspor 86 mesh tanpa tepi terbuka. Situs memakai enam gaya visual dan membuka Match Night saat jersey ditemukan. Catatan di buku dapat diubah lewat Studio 3D. Baca INTERACTIONS.md.

- CP-23 · Cadangan sesi aktif ada di `studio/checkpoints/CP23-active.blend` dan `studio/checkpoints/CP23-first-pass.blend`. Keempat objek tetap memakai nama semula. Jersey dan syal memakai UV dari dua foto pengguna. Bola memakai bola UV 5.040 segitiga dan peta alur panel. Ballon d’Or memakai logam, ukiran, dudukan mineral dan refleksi cahaya studio. GLB akhir berisi 86 mesh dengan 149.736 segitiga jarak dekat dan 90.458 segitiga jarak jauh.

- Papan pengalaman · Situs menata hingga lima bingkai dari mesh Memento sesuai urutan gambar di CMS. Daftar dan detail memakai seluruh pengalaman. Latar mode statis ada di `public/studio/experience-board.webp`. Berkas Blender dan GLB CP-23 tetap sama.

- CP-24 · Perubahan jersey dikerjakan lewat MCP Blender Lab pada sesi CP-23. Sumber aktif sekarang `studio/Studio-Imam-24.blend`. Cadangan sebelum penyuntingan ada di `studio/checkpoints/CP24-before-jersey.blend`. `studio/drape24.py` mencatat perubahan titik kain pada mesh jersey yang sudah ada. Kain ditahan di bahu, dijatuhkan dalam 48 langkah relaksasi dengan batas permukaan kursi, lalu posisi akhirnya disimpan di mesh. Pratinjau dan hasil ekspor tidak menunjukkan perpotongan dengan Chair atau Lumbar pada pose istirahat. GLB berisi 86 mesh, 149.736 segitiga dekat dan 90.458 jauh. Hanya atribut Jersey yang berubah. Gambar siang dan malam telah dirender ulang.

- CP-25 · Kerah jersey disunting di sesi MCP Blender Lab CP-24. Cadangan ada di `studio/checkpoints/CP25-jersey-before.blend`. Bukaan menembus dua lapis kain, dengan tepi kuning melengkung dan lapisan dalam biru tua. Tidak ada perpotongan dengan Chair dan Lumbar. Ekspor situs memuat 86 mesh, 149.940 segitiga jarak dekat dan 90.662 jarak jauh. Hanya Jersey yang berubah. Kamera koleksi melihatnya sedikit lebih tinggi agar bukaan terlihat.

- CP-26 · Jersey disunting melalui MCP Blender Lab pada sesi CP-25. Cadangan ada di `studio/checkpoints/CP26-shirt-before.blend`. Kain ditata dengan 64 langkah relaksasi terhadap sandaran dan penyangga punggung. Sambungan lengan, lipatan bahu, bagian dalam dan tekstur rajut diperbaiki. GLB mempertahankan 86 mesh dengan 149.948 segitiga jarak dekat dan 90.670 jarak jauh. Hanya atribut Jersey yang berubah. Uji ekspor memeriksa bukaan leher, kedua bahu, ruang kosong di depan dan kemiringan ujung bawah.
