# Portofolio Imam Mahmuda

Portofolio dwibahasa dengan Next.js App Router, React, Tailwind CSS, dan Supabase. Halaman publik tersedia dalam [Bahasa Indonesia](https://web-portofolio-imam.netlify.app) dan [English](https://web-portofolio-imam.netlify.app/en).

## Menjalankan proyek

Gunakan Node.js 22 atau lebih baru.

```sh
npm ci
npm run dev
npm run lint
npm test
npm run build
```

Beranda, proyek, CV, sitemap, metadata, dan font lokal dapat berjalan dengan data bawaan tanpa konfigurasi CMS.

## Konfigurasi CMS

Salin `.env.example` ke `.env.local` dan isi nilai Supabase dan admin. Isi `SUPABASE_SECRET_KEY` dengan kunci rahasia proyek Supabase. Untuk proyek yang masih memakai kunci lama, isi `SUPABASE_SERVICE_ROLE_KEY`. Simpan kunci dan rahasia admin di server. Gunakan kata sandi khusus dan nilai acak terpisah minimal 32 karakter untuk `ADMIN_SESSION_SECRET`.

Jalankan migrasi di `supabase/migrations/` sesuai urutan timestamp pada proyek Supabase. Untuk database yang telah berisi data, simpan cadangan sebelum migrasi. Migrasi menambahkan revisi, membatasi tulis untuk role server, serta memasang pembatas login bersama. Data konten yang sudah ada tidak dihapus. Bucket `Foto Porto` tetap dapat dibaca publik. Unggah dan hapus dilakukan melalui server admin.

Masuk ke `/admin`, edit sebagai draf, lalu pilih **Publikasikan perubahan**. Di **Proyek**, tandai proyek pilihan dan gunakan filter **Pilihan** untuk mengatur urutannya di laci dan proyektor. Pemegang versi lama akan mendapat pesan konflik bila publikasi lain sudah terjadi. **Reset ke bawaan** membuat revisi baru. File gambar yang telah diunggah tetapi drafnya batal dapat tetap berada di Storage. Foto yang dilepas dari konten terbit dihapus sesudah publikasi jika sudah tidak direferensikan.

Di **CV**, pilih **Tambah kategori** dan unggah PDF maksimal 4 MB tanpa kata sandi. Untuk penggantian, pilih kategori lalu **Ganti PDF**. Periksa hasilnya lewat **Unduh PDF**. Kategori aktif pertama menjadi CV utama. Isi versi Inggris bila diperlukan dan pilih studi kasus di **Proyek terkait**.

Server membuat bucket privat `portfolio-cv` pada unggahan pertama menggunakan kunci server Supabase. PDF unggahan hanya dapat diunduh publik lewat `/api/cv/[file]` selama kategorinya aktif dan sudah diterbitkan. Berkas lama yang masih dirujuk oleh riwayat tetap tersedia untuk pemulihan. Unggahan dari draf yang dibuang dapat tertinggal di bucket privat. PDF bawaan di `public/cv/` tetap merupakan aset publik meskipun disembunyikan dari menu.

Di tab **Sertifikasi**, isi bidang, penerbit, dan URL dokumen resmi, lalu unggah gambar sampul. Gambar lampiran bersifat opsional. Bidang yang terisi muncul sebagai filter, dan setiap lampiran tampil sebagai lembar berikutnya dari sertifikat yang sama.

Setel `ADMIN_CLIENT_IP_HEADER` hanya bila reverse proxy mengisi dan menimpa header asal klien tersebut. Tanpa header yang dipercaya, login menggunakan satu jatah percobaan bersama.

## Struktur

- `app/` memuat halaman, route handler CMS, dan metadata.
- `components/portfolio/` memuat tampilan publik, termasuk indeks proyek, potret profil, dan galeri sertifikat.
- `components/admin/` memuat form CMS.
- `lib/server/` menangani Supabase dan operasi aset. `lib/portfolioSchema.mjs` merupakan kontrak konten bersama.
- `data/` memuat terjemahan dan konten bawaan.
- `public/cv/` memuat PDF per peran. `app/fonts/` memuat font berlisensi SIL OFL untuk build tanpa unduhan font.
- `docs/AUDIT.md` mendokumentasikan kondisi awal sebelum perubahan di atas.

## Jalur publik

Lokal Indonesia memakai `/` dan `/projects/{slug}`. Lokal Inggris memakai `/en` dan `/en/projects/{slug}`. Tautan lama yang memakai `?lang=en` atau ID proyek dialihkan ke URL kanonis.
