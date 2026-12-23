# Opus

Perpustakaan online untuk budaya dan literasi daerah. Dibuat untuk cabang Web Development, IT Competition 2026 (HIMATIF Politeknik Negeri Indramayu), subtema Budaya dan Pariwisata.

- Live demo: https://opus-budaya.vercel.app
- Repositori: https://github.com/fitrahmoef/opus

## Masalah yang dijawab

Ungkapan, naskah, dan tradisi daerah tersebar di banyak tempat. Sering kali yang tersisa hanya terjemahannya, tanpa teks asli, cara melafalkan, atau sumber yang jelas. Opus menyimpan keempatnya di satu halaman dan memberi warga jalan untuk menambah koleksi lewat pemeriksaan kurator.

## Fitur

| Halaman | Isi |
| --- | --- |
| `/` | Katalog berbentuk bundel lontar. Bisa dicari, disaring menurut kategori, daerah, dan simpanan. Filter tersimpan di URL sehingga bisa dibagikan. |
| `/jelajah` | Planet 3D dengan tujuh pulau. Berjalan dan berlayar ke pameran, sentuh, lalu kumpulkan bilahnya. |
| `/arsip/[slug]` | Teks daerah, terjemahan, atau keduanya berdampingan. Pelafalan per baris, asal-usul sumber, dan angklung yang bisa dimainkan. |
| `/kuis/[slug]` | Ringkasan bacaan, tiga soal, dan pembahasan. |
| `/kontribusi` | Formulir kiriman warga, termasuk merekam suara langsung dari peramban. Pengirim mendapat halaman status. |
| `/kurator` | Antrean kiriman: sunting, setujui, atau tolak dengan catatan. |

Hanya entri berstatus `verified` yang tampil di katalog. Rekaman pada entri yang belum disetujui hanya bisa didengar kurator.

## Teknologi

- Next.js (App Router) dan React dengan TypeScript
- Three.js untuk planet di `/jelajah`. Semua modelnya disusun lewat kode, tanpa aset unduhan
- libSQL: berkas SQLite saat lokal, Turso saat di hosting
- Zod untuk validasi, Vitest untuk pengujian
- Web Speech API, Web Audio API, dan MediaRecorder dari peramban

## Menjalankan di komputer sendiri

Perlu Node.js 20.9 atau lebih baru.

```bash
git clone https://github.com/fitrahmoef/opus.git
cd opus
npm install
cp .env.example .env.local
npm run dev
```

Buka http://localhost:3000. Tabel dan 12 arsip awal dibuat otomatis di `data/opus.db` saat halaman pertama dibuka.

Untuk membuka panel kurator, isi dua nilai ini di `.env.local`:

| Variabel | Keterangan |
| --- | --- |
| `CURATOR_PASSCODE` | Kata sandi masuk kurator |
| `SESSION_SECRET` | Minimal 32 karakter acak. Perintah pembuatnya ada di `.env.example` |
| `DATABASE_URL` | Kosongkan untuk SQLite lokal, atau isi URL Turso |
| `DATABASE_AUTH_TOKEN` | Token Turso, hanya untuk hosting |

## Alur demo

1. Buka katalog, cari "bambu", lalu baca arsip Angklung dan mainkan nadanya.
2. Buka `/jelajah`, berlayar ke beberapa pulau, dan coba pamerannya. Bisa juga lewat tur otomatis.
3. Kirim arsip baru di `/kontribusi`, sertakan rekaman suara.
4. Masuk ke `/kurator`, rapikan teksnya, lalu setujui.
5. Kembali ke katalog. Arsip baru sudah tampil.

## Pemeriksaan kode

```bash
npm run lint
npm run typecheck
npm test
npm run build
```

`npm run typecheck` dijalankan setelah `npm run dev` atau `npm run build` pertama, karena Next.js membuat berkas tipenya saat itu.

## Memasang di Vercel

1. Buat basis data di Turso, lalu salin URL dan tokennya.
2. Impor repositori ini di Vercel.
3. Isi keempat variabel lingkungan di atas.
4. Setelah tersambung, setiap push ke `main` otomatis ter-deploy.

Tanpa `DATABASE_URL`, situs tetap berjalan di Vercel tetapi kontribusi disimpan di penyimpanan sementara dan bisa hilang sewaktu-waktu.

## Struktur

```
src/app          halaman, server action, dan rute rekaman
src/components   komponen antarmuka
src/data         koleksi awal
src/immersive    planet 3D: medan, pulau, pameran, kamera, dan suara
src/lib          basis data, validasi, sesi, dan logika katalog
src/styles       gaya per bagian
tests            pengujian
```

## Kontrol di planet

| Cara | Hasil |
| --- | --- |
| Ketuk tanah atau laut | Berjalan ke titik itu, naik perahu bila menyeberang |
| Tombol panah atau WASD | Berjalan langsung |
| Geser | Memutar pandangan |
| Ketuk pameran | Menjalankan pamerannya |
| Tombol nama pulau | Pergi ke pulau itu |
| Ketuk harimau | Membuatnya melompat |

Bila perangkat meminta gerakan minimal, perpindahan antar pulau terjadi seketika. Tanpa WebGL, halaman menampilkan daftar arsipnya.

## Logo dan maskot

Kepala harimau Opus disusun dari ragam hias: loreng dahi berbentuk tumpal, mata dari kelopak kawung, surai dari bilah lontar, dan hidung semerah tali pengikat naskah. Bentuknya disimpan di `src/lib/tigerMark.ts`, dan dipakai bersama oleh logo situs serta wajah maskot 3D. Berkas siap pakai ada di `public/logo`.

## Catatan pelafalan

Bila belum ada rekaman kontributor, teks dibacakan suara sintetis dari perangkat pembaca. Jika suara bahasa daerahnya tidak tersedia, dipakai suara Indonesia dan halaman memberi tahu hal itu.

## Sumber dan lisensi pihak ketiga

Sumber setiap arsip tercantum di halamannya. Fon Grenze, Plus Jakarta Sans, Noto Sans Javanese, dan Noto Sans Buginese memakai SIL Open Font License. Logo, motif, dan ilustrasi digambar untuk proyek ini.
