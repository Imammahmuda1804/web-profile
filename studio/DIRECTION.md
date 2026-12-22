# Studio Imam

## Sumber model

Gunakan MCP Blender Lab di jendela Blender yang telah dibuka pengguna. Periksa versi, jalur berkas, perubahan yang belum disimpan, koleksi dan objek aktif sebelum menyunting. Jika tersambung kembali setelah interupsi, baca `docs/PROGRESS.md` dan cocokkan dengan sesi. Sumber ekspor CP-26 adalah `studio/Studio-Imam-26.blend`. Versi sebelumnya tetap di `studio/Studio-Imam-25.blend`, `studio/Studio-Imam-24.blend`, `studio/Studio-Imam-23.blend`, `studio/Studio-Imam-22.blend`, `studio/Studio-Imam-21.blend`, `studio/Studio-Imam-20.blend`, `studio/Studio-Imam-19.blend`, `studio/Studio-Imam-18.blend`, `studio/Studio-Imam-17.blend`, `studio/Studio-Imam-15.blend` dan `studio/Studio-Imam.blend`. Sumber awal adalah `studio/workshop.blend`. Lindungi suntingan pengguna dan simpan salinan berversi di `studio/checkpoints/` sebelum perubahan besar.

CP-26 memindahkan tumpuan jersey ke satu bahu. Lipatan di bagian duduk berhenti dekat bagian atas sandaran. Kedua lengan terhubung dengan badan dan sisi dalam memakai motif tanpa angka. `studio/fold26.py` mencatat penyuntingan pada sesi CP-25. Lipatan akhirnya tersimpan di mesh, sedangkan gerakan kecil ujung kain dihitung di `room.js`.

CP-25 mempertahankan lipatan badan dan lengan CP-24. `studio/collar25.py` mencatat revisi satu kali dari CP-24 pada sesi aktif. Bukaan leher menembus kedua lapisan. Jangan tutup lubang saat menyederhanakan model. Uji di `tests/studio.test.mjs` memeriksa bukaan dan kedua bahu pada hasil ekspor.

CP-23 memuat 86 mesh. Setelah `live_export.py`, `pack.mjs` menyimpan indeks untuk 90.458 segitiga saat kamera jauh dan 149.736 saat mendekat. `studio/props23.py` mencatat revisi Football, GoldenBall, Jersey dan Scarf di Blender Lab. Keempat mesh mempertahankan koordinat UV dan semua indeks saat dilihat dari jauh. Pertahankan tiga tekstur di `public/studio/`. Berkas `jersey23.jpg` dan `scarf23.jpg` berasal dari foto pengguna. `node studio/panelMaps.mjs` menghasilkan `panels23.png` untuk relief, warna panel dan ukiran. Blender menyimpan salinan ketiganya di berkas kerja. Situs memuat tekstur dari folder publik lewat `matchMaterials.js`.

 `studio/props22.py` mencatat penambahan sebelas mesh dari sesi CP-21. Gunakan berkas kerja terbaru saat melanjutkan penyuntingan. Nama AfterHours, CampTicket, Watch dan Coffee menjadi patokan untuk cetakan, layar jam dan uap. Jika posisi mereka berubah, sesuaikan `studioEffects.js` dan `lib/studioCollection.mjs`. Jersey mengikuti kursi dan Crest mengikuti proyektor. `studio/props21.py` mencatat pembaruan pada tiga mesh di sesi aktif. Mask dan Watch bertumpu pada Bugle. Lipatan kain sudah tersimpan di mesh. Rumah Gadang memakai enam gonjong samping dan satu gonjong pintu masuk. Earth42 menggantung dari rak di atas monitor. Titik gantung dan arah muka mengikuti `studio/details20.py` serta `components/portfolio/studio/collection.js`. Buku tugas akhir dan Daily Bugle menerima tekstur dinamis melalui `components/portfolio/studio/paper.js`. Cetakan pada koleksi CP18 · Cetakan memakai gambar yang dipaketkan di dalam berkas Blender. Ekspor mengecualikan objek bertanda `print18` karena sisi web menerima tekstur dari CMS atau `public/studio/prints18.webp`. Koleksi Arsip - Diorama menyimpan miniatur lama di luar koleksi ekspor. Pertahankan Projector, Optics dan Tray sebagai unit bergerak. Three.js menggambar layar, berkas cahaya, label dan tekstur dari CMS. Skrip `studio17.py`, `studio18.py`, `board18.py`, `earth42.py` dan `details20.py` mencatat perubahan sekali jalan pada sesi aktif. Untuk menyunting lagi, buka sesi dan periksa berkas yang sedang aktif.

Semua keluaran berada di dalam proyek. Berkas kerja yang belum bernama atau berada di luar proyek harus disimpan ke nama baru di `studio/`. Periksa lokasi yang tersimpan. Jika koneksi MCP terputus, sambungkan ulang ke sesi aktif.

## Arah visual

Diorama Padang memakai meja walnut, logam matte, aksen pada kabinet jingga, cahaya siang dari jendela dan lampu meja hangat saat malam. Kamera bergerak dari kanan depan ke permukaan benda. Pertahankan perbandingan ukuran antara monitor, papan ketik dan ponsel. Satu unit studio mewakili 0,5 m. Pusat lokal koleksi berada di X 14. Koordinat web mengikuti X lokal, Z, lalu negatif Y.

## Ekspor berikutnya

1. Gunakan koleksi Studio Imam di berkas kerja aktif. Pass pembuatan model dalam `forms.py`, `compose.py`, `devices.py`, `finish.py` dan `refine.py` adalah catatan pekerjaan sebelumnya. Skrip lama `build.py`, `night.py`, dan `stills.py` mengacu pada versi awal. Jangan menjalankan ulang untuk mengganti model di sesi pengguna.
2. Tinjau nama mesh dan transformasi sebelum memakai `live_export.py` melalui MCP dengan modul bpy, Path dan direktori root proyek. Pass ekspor bekerja pada salinan sementara, menghasilkan `studio/renders/revision/raw.glb` dengan warna dan oklusi per verteks. Pertahankan nama objek yang dikendalikan web.
3. Periksa sudut di `components/portfolio/studio/shots.json`. Render siang memakai kamera ikhtisar. `render_views.py` menghasilkan sudut lainnya melalui timer Blender. Tunggu semua render selesai. Pastikan kamera, lampu, lokasi benda, visibilitas dan jalur keluaran kembali ke keadaan semula.
4. Jalankan `node studio/pack.mjs` dari akar proyek setelah memastikan seluruh gambar PNG dan GLB mentah tersedia. Pengemas memeriksa dekode GLB meshopt, lalu membuat aset di `public/studio/`. Jalankan `npm test` dan tinjau ulang situs pada layar lebar dan sempit.

Lihat `docs/DESIGN-3D.md` untuk sasaran visual dan `docs/INTERACTIONS.md` untuk gerak kamera, suara dan pengelolaan konten.
