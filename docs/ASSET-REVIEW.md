# Aset publik Studio Imam

Inventaris pendamping [panduan interaksi](INTERACTIONS.md). Berkas yang disertakan dalam `public/` dapat dibuka lewat URL langsung. Menghapus judul dari pemutar saja masih menyisakan berkas audio di server.

## Musik

| Berkas di `public/studio/` | Asal | Pemeriksaan sebelum rilis |
| --- | --- | --- |
| `jendela-sore.mp3` | Jendela Sore, komposisi yang dibuat di proyek melalui `studio/music.mjs` | Tersedia di kedua paket. Simpan skrip sumber bersama proyek. |
| `cant-del-barca.mp3` | Cant del Barça, rekaman dari pemilik situs untuk Match Night | Izin distribusi publik belum dikonfirmasi. |
| `sunflower.mp3` | Sunflower, Post Malone dan Swae Lee, rekaman dari pemilik situs | Izin distribusi publik belum dikonfirmasi. |
| `stay-at-your-house.mp3` | I Really Want to Stay at Your House, Rosa Walton, rekaman dari pemilik situs | Izin distribusi publik belum dikonfirmasi. |
| `lumiere.mp3` | Lumière, Lorien Testard dan Alice Duport-Percier, rekaman dari pemilik situs | Izin distribusi publik belum dikonfirmasi. |

### Menyiapkan versi dengan satu lagu bawaan

Jalankan `npm run prepare:original-audio` di akar proyek. Setiap proses membuat salinan sumber baru di `build/original-audio-…/`. Gunakan folder yang dicetak oleh perintah itu sebagai sumber untuk instalasi dependensi dan build terpisah. Salinan membawa `NEXT_PUBLIC_STUDIO_ORIGINAL_AUDIO_ONLY=1` di `.env.production`. Atur kredensial yang diperlukan melalui lingkungan penerbitan. Berkas rahasia proyek tidak ikut disalin.

Paket ini hanya menyertakan Jendela Sore. Pengunjung tetap dapat memilih lagu dari perangkat. Periksa keluaran paket dan URL aset lama setelah penerbitan, termasuk salinan yang mungkin tersimpan di cache. Membuat paket ini tidak mengubah situs yang sedang tayang. Empat MP3 tambahan tetap tersedia di proyek lengkap.

## Gambar, model dan dokumen

| Kelompok | Asal dan pemakaian | Yang perlu ditinjau |
| --- | --- | --- |
| Model, tekstur ruangan dan gambar seperti `day.webp` | Studio Blender milik proyek, termasuk tampilan ketika WebGL tidak tersedia | Tinjau juga gambar yang terlihat pada permukaan objek dan hasil render. |
| `prints18.webp` | Atlas cetak berisi antara lain sampul manga, poster dan stiker | Pastikan sumber dan izin setiap gambar pihak ketiga atau ganti dengan karya yang diizinkan. |
| `jersey23.jpg`, `scarf23.jpg` | Referensi Barcelona yang disediakan pemilik situs | Konfirmasi penggunaan foto dan unsur merek sebelum distribusi. |
| `overview-live.jpg`, `overview-still.jpg` | Tangkapan studio 3D dan gambar cadangan dari sudut serupa | Perbarui keduanya ketika tampilan ruangan berubah. Periksa materi yang ikut terlihat. |
| `mortgage-id.svg`, `mortgage-en.svg` dan versi JPG | Diagram alur KPR buatan proyek untuk studi kasus dan pratinjau tautan | Tetap beri label diagram. Gunakan gambar aplikasi dari CMS bila sudah tersedia dan aman dibagikan. |
| Profil, album, foto magang dan PMM | Data dan penyimpanan media CMS | Periksa persetujuan orang yang terlihat dan informasi internal. Bedakan ilustrasi dan foto kegiatan. |
| Sertifikat dan lampiran proyek | Terbitan lembaga dan berkas yang ditautkan melalui CMS | Periksa nomor identitas, data peserta lain, tautan verifikasi dan izin publikasi. |
| `public/cv/imam-mahmuda-*.pdf` dan unggahan CV | Lima berkas awal berbahasa Inggris, dapat diganti per kategori di CMS | Periksa tanggal, bahasa, kontak dan tautan sebelum membagikannya. Periksa pula salinan lama bila mengganti berkas. |

Versi satu lagu hanya menyaring audio. Gambar, dokumen dan isi CMS tetap perlu diperiksa secara terpisah. Catatan ini mencatat asal yang diketahui dan pemeriksaan yang masih terbuka.
