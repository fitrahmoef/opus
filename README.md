<p align="center">
  <a href="https://opus-budaya.vercel.app"><img src="docs/gambar/banner.jpg" alt="Opus, perpustakaan budaya daerah" width="100%"></a>
</p>

<p align="center">
  <a href="https://opus-budaya.vercel.app"><b>Buka situsnya</b></a> &nbsp;·&nbsp;
  <a href="#fitur">Fitur</a> &nbsp;·&nbsp;
  <a href="https://youtu.be/yfTN4sIUpm8"><b>Tonton video demo</b></a> &nbsp;·&nbsp;
  <a href="#tech-stack">Tech stack</a> &nbsp;·&nbsp;
  <a href="#menjalankan-di-komputer-sendiri">Menjalankan</a> &nbsp;·&nbsp;
  <a href="#identitas-visual">Identitas visual</a>
</p>

Opus adalah perpustakaan online untuk budaya dan literasi daerah. Kami membuatnya untuk cabang Web Development, IT Competition 2026 (HIMATIF Politeknik Negeri Indramayu), subtema Budaya dan Pariwisata.

## Masalah yang dijawab

Ungkapan, naskah, dan tradisi daerah tersebar di banyak tempat. Sering kali yang tersisa hanya terjemahannya, tanpa teks asli, cara melafalkan, atau sumber yang jelas. Opus menyimpan keempatnya di satu halaman dan memberi warga jalan untuk menambah koleksi lewat pemeriksaan kurator.

## Fitur

### Katalog yang ditarik seperti lontar

Setiap arsip adalah satu bilah dalam bundel. Bilah bisa dicari, disaring menurut kategori dan daerah, lalu disimpan tanpa perlu akun. Pilihan filter ikut tersimpan di URL sehingga bisa dibagikan.

<img src="docs/gambar/katalog.jpg" alt="Katalog berbentuk bundel lontar dengan pencarian dan filter" width="100%">

### Ruang perpustakaan

Enam rak berjejer di satu lorong, satu rak untuk tiap kawasan. Isinya 38 buku, satu dari setiap provinsi: cerita rakyat, sejarah, dan tradisi. Pengunjung berjalan di lorong bersama harimau Opus, dengan papan ketik di laptop atau joystick di ponsel. Buku yang bisa dipinjam berjejer di antara buku lain dan judulnya tertulis di punggungnya. Ketuk untuk mengambilnya.

<img src="docs/gambar/perpustakaan.jpg" alt="Lorong perpustakaan 3D dengan enam rak dan jendela gunungan di ujungnya" width="100%">

<img src="docs/gambar/jalan.jpg" alt="Pengunjung bercaping berjalan di lorong ditemani harimau" width="100%">

<table>
  <tr>
    <td width="50%"><img src="docs/gambar/rak.jpg" alt="Rak Sulawesi penuh buku, enam di antaranya berjudul"></td>
    <td width="50%"><img src="docs/gambar/ambil-buku.jpg" alt="Buku Malin Kundang diambil dari rak dan mulai terbuka"></td>
  </tr>
</table>

### Pinjam seperti di perpustakaan

Bab pertama setiap buku bebas dibaca. Untuk membaca sampai selesai atau mengunduh PDF, pembaca masuk dengan nama pengguna atau akun Google, lalu meminjam. Batasnya tiga buku selama tujuh hari. Setelah tenggat, pinjaman terhapus sendiri, dan PDF disusun saat diminta tanpa disimpan, sehingga penyimpanan server tidak menumpuk.

<table>
  <tr>
    <td width="50%"><img src="docs/gambar/buku.jpg" alt="Halaman buku Laksamana Malahayati yang sedang dipinjam"></td>
    <td width="50%"><img src="docs/gambar/pinjaman.jpg" alt="Meja baca dengan dua buku pinjaman beserta sisa harinya"></td>
  </tr>
</table>

### Planet Nusantara

Kepulauan Indonesia dibungkus menjadi satu planet kecil, dari Sumatra sampai Papua, dan bisa dijelajahi dengan berjalan dan berlayar. Tujuh pamerannya berdiri di daerah asalnya. Garis pantainya diambil dari peta sungguhan; Jawa, Bali, dan Lingga diperbesar supaya pamerannya muat. Harimau Opus ikut menemani. Setiap pameran bereaksi saat disentuh: angklung berbunyi, kain batik tercelup, bundel lontar terbuka.

Di antara pameran itu berdiri 33 aset budaya, sehingga ke-38 provinsi terwakili: jalur dari Riau, reog dari Jawa Timur, tongkonan dari Sulawesi Selatan, sampai patung bisj dari Papua Selatan. Tiap aset menautkan sumber keterangannya. Pilih provinsinya di bagian bawah layar, lalu tokohnya berjalan ke sana. Dari halaman arsip, tombol *Lihat di planet 3D* langsung membawa pengunjung ke depan pamerannya.

<table>
  <tr>
    <td width="50%"><img src="docs/gambar/angklung.jpg" alt="Pemain dan harimau di depan pameran angklung"></td>
    <td width="50%"><img src="docs/gambar/berlayar.jpg" alt="Pemain dan harimau berlayar menuju Gunung Daik"></td>
  </tr>
  <tr>
    <td><img src="docs/gambar/batik.jpg" alt="Kain batik bermotif kawung setelah dicelup"></td>
    <td><img src="docs/gambar/lontar.jpg" alt="Bundel lontar terbuka dengan empat baris aksara Jawa"></td>
  </tr>
</table>

<img src="docs/gambar/pacu-jalur.jpg" alt="Pacu Jalur mewakili Provinsi Riau di planet" width="100%">

### Baca, dengar, lalu uji

Teks daerah dan terjemahannya bisa dibaca bergantian atau berdampingan, dengan tombol dengar di tiap baris. Setelah itu ada kuis tiga soal beserta pembahasannya.

Menyimpan arsip dan mengerjakan kuis tidak perlu akun. Pengunjung yang ingin membawanya ke perangkat lain bisa mendaftar; simpanan dan hasil kuis di perangkatnya langsung pindah ke akun.

<table>
  <tr>
    <td width="50%"><img src="docs/gambar/pembaca.jpg" alt="Halaman arsip Hanacaraka dengan aksara Jawa"></td>
    <td width="50%"><img src="docs/gambar/kuis.jpg" alt="Halaman kuis angklung"></td>
  </tr>
</table>

### Tanya Harimau

Maskot Opus bisa ditanya lewat tombol di sudut layar. Pertanyaan dicocokkan dulu dengan arsip, buku, dan panduan situs, lalu Gemini menyusun jawabannya hanya dari catatan yang ditemukan, lengkap dengan tautan halamannya. Bab lanjutan buku tidak ikut dikirim, jadi akhir ceritanya tetap ada di buku pinjaman.

Semua umur bisa bertanya, termasuk soal Opus sendiri. Secara bawaan jawabannya diambil langsung dari koleksi tanpa AI. Jawaban Gemini menyala lewat satu kotak centang. Saat Gemini gangguan atau kuotanya habis, jawaban kembali diambil dari koleksi. Batasnya 40 pertanyaan per 10 menit untuk tiap pengunjung.

### Kiriman warga, diperiksa kurator

Siapa pun bisa mengirim teks dan merekam suara langsung dari peramban, lalu memantau statusnya. Kurator menyunting, menyetujui, atau menolak dengan catatan. Panelnya juga memuat ringkasan angka, sebaran arsip per provinsi, dan tombol untuk menarik kiriman yang sudah terbit. Hanya entri berstatus `verified` yang tampil di katalog.

### Situs diurus dari panel kurator

Setelah masuk dengan nama pengguna dan kata sandi, kurator bisa menambah, mengubah, dan menghapus arsip serta buku, mengganti tulisan, warna, logo, dan motif, juga menaruh aset budaya baru di planet. Ada 40 bentuk 3D, dari rumah gadang sampai perahu pinisi, dan papan bergambar untuk aset yang bentuknya belum tersedia.

<img src="docs/gambar/kontribusi.jpg" alt="Formulir kontribusi" width="100%">

### Nyaman di ponsel

<img src="docs/gambar/ponsel.jpg" alt="Katalog, perpustakaan, planet, dan Tanya Harimau di layar ponsel" width="100%">

### Daftar halaman

| Halaman | Isi |
| --- | --- |
| `/` | Katalog arsip dengan pencarian, filter, dan simpanan |
| `/perpustakaan` | Ruang 3D dengan enam rak, ditambah daftar bukunya |
| `/buku/[slug]` | Isi buku, peminjaman, dan unduhan PDF |
| `/akun` | Masuk dan daftar. Setelah masuk: meja baca berisi pinjaman, sisa hari, saran bacaan, arsip tersimpan, dan hasil kuis |
| `/jelajah` | Planet 3D berbentuk kepulauan Indonesia dengan tujuh pameran interaktif dan aset budaya 38 provinsi. `?tuju=[slug]` langsung menuju satu pameran |
| `/arsip/[slug]` | Teks daerah, terjemahan, pelafalan, asal-usul sumber, dan tautan ke pamerannya di planet |
| `/kuis/[slug]` | Ringkasan bacaan, tiga soal, dan pembahasan |
| `/kontribusi` | Formulir kiriman warga dan perekam suara |
| `/kurator` | Antrean pemeriksaan kiriman, ringkasan angka, dan sebaran per provinsi |
| `/kurator/arsip`, `/kurator/buku` | Tambah, ubah, dan hapus arsip atau buku |
| `/kurator/peta` | Aset budaya di planet |
| `/kurator/tampilan` | Tulisan, warna, dan gambar situs |
| `/kurator/akun` | Akun kurator |
| `/privasi` | Data yang disimpan dan cara menghapusnya |

## Tech stack

<img src="docs/gambar/teknologi.png" alt="Tech stack Opus dalam bentuk bilah lontar" width="100%">

| Teknologi | Alasan dipakai |
| --- | --- |
| [Next.js](https://nextjs.org) dan [React](https://react.dev) | Halaman disusun di server sehingga cepat terbuka, formulir memakai server action |
| [TypeScript](https://www.typescriptlang.org) | Bentuk data sama dari basis data sampai antarmuka |
| [Three.js](https://threejs.org) | Planet, ruang perpustakaan, dan maskot. Semua modelnya disusun lewat kode, tanpa aset unduhan |
| [libSQL](https://docs.turso.tech/libsql) dan [Turso](https://turso.tech) | SQLite saat lokal, basis data terkelola saat di hosting, tanpa mengubah kode |
| [Zod](https://zod.dev) | Memeriksa semua isian formulir di server |
| [Gemini API](https://ai.google.dev) | Menyusun jawaban Tanya Harimau dari isi koleksi |
| [pdf-lib](https://pdf-lib.js.org) | Menyusun PDF buku saat diminta |
| scrypt dan OpenID Connect | Menyimpan kata sandi dalam bentuk hash, dan masuk lewat Google |
| Web Audio, Web Speech, MediaRecorder | Bunyi angklung, pembacaan kiriman warga, dan rekaman langsung dari peramban |
| edge-tts | Berkas pelafalan koleksi awal dan bab pertama buku, dibuat sekali sebelum rilis |
| [Vitest](https://vitest.dev) dan [ESLint](https://eslint.org) | Pengujian aturan data dan pemeriksaan gaya kode |

### Aliran data

<img src="docs/gambar/arsitektur.png" alt="Aliran data dari peramban ke server Next.js lalu ke basis data" width="100%">

### Struktur

```
src/app          halaman, server action, dan rute rekaman
src/components   komponen antarmuka
src/data         koleksi awal dan 38 buku
src/immersive    planet 3D: peta Nusantara, medan, pameran, maskot, kamera, dan suara
                 library/ berisi ruang perpustakaan dan bukunya
src/lib          basis data, validasi, akun, pinjaman, PDF, dan logika katalog
src/styles       gaya per bagian
tests            pengujian
```

## Identitas visual

<img src="docs/gambar/identitas.png" alt="Logo harimau, palet warna, dan empat motif batik" width="100%">

Kepala harimau Opus disusun dari ragam hias: loreng dahi berbentuk tumpal, mata dari kelopak kawung, surai dari bilah lontar, dan hidung semerah tali pengikat naskah. Bentuknya disimpan di `src/lib/tigerMark.ts`, dan dipakai bersama oleh logo situs serta wajah maskot 3D. Berkas siap pakai ada di `public/logo`.

Tiap kategori punya warna dan motif sendiri: kawung untuk Naskah, mega mendung untuk Bahasa & Audio, parang untuk Kriya, dan tumpal untuk Tradisi. Judul memakai fon Grenze, teks memakai Plus Jakarta Sans.

## Menjalankan di komputer sendiri

Perlu Node.js 20.9 atau lebih baru.

```bash
git clone https://github.com/fitrahmoef/opus.git
cd opus
npm install
cp .env.example .env.local
npm run dev
```

Buka http://localhost:3000. Tabel dan 40 arsip awal dari 38 provinsi dibuat otomatis di `data/opus.db` saat halaman pertama dibuka. Skema tabelnya ada di `src/lib/schema.ts`, dan isi awalnya di `src/data`.

| Variabel di `.env.local` | Keterangan |
| --- | --- |
| `CURATOR_USERNAME` | Nama pengguna kurator utama, bawaannya `kurator` |
| `CURATOR_PASSCODE` | Kata sandi kurator utama. Kurator lain ditambahkan dari panel |
| `SESSION_SECRET` | Minimal 32 karakter acak. Perintah pembuatnya ada di `.env.example` |
| `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET` | Opsional. Tombol masuk Google muncul bila keduanya terisi |
| `GEMINI_API_KEY` | Opsional. Kunci dari [Google AI Studio](https://aistudio.google.com/apikey) untuk Tanya Harimau. Perlu `SESSION_SECRET` juga |
| `GEMINI_MODEL` | Opsional. Bawaannya `gemini-3.5-flash-lite` |
| `DATABASE_URL` | Kosongkan untuk SQLite lokal, atau isi URL Turso |
| `DATABASE_AUTH_TOKEN` | Token Turso, hanya untuk hosting |

### Masuk dengan Google

1. Di [Google Cloud Console](https://console.cloud.google.com/apis/credentials), buat OAuth client berjenis *Web application*.
2. Tambahkan alamat berikut ke *Authorized redirect URIs*: `http://localhost:3000/akun/google/kembali`, dan alamat yang sama di domain hosting.
3. Isi `GOOGLE_CLIENT_ID` dan `GOOGLE_CLIENT_SECRET`.
4. Di halaman *Branding*, isi beranda dan tautan `/privasi`, lalu tekan *Publish app* di halaman *Audience*. Sebelum itu, hanya akun penguji yang bisa masuk.

Opus hanya meminta nama. Alamat surel tidak diminta dan tidak disimpan.

### Alur demo

1. Buka katalog, cari "bambu", lalu baca arsip Angklung dan mainkan nadanya.
2. Buka `/perpustakaan`, pilih satu rak, ambil bukunya, lalu buat akun dan pinjam. Unduh PDF-nya.
3. Buka `/jelajah`, berlayar ke beberapa pulau, dan coba pamerannya. Bisa juga lewat tur otomatis.
4. Tekan tombol Tanya di halaman mana pun, centang AI Gemini, lalu tanyakan "Apa itu Dalihan Na Tolu?".
5. Kirim arsip baru di `/kontribusi`, sertakan rekaman suara.
6. Masuk ke `/kurator`, rapikan teksnya, lalu setujui.
7. Kembali ke katalog. Arsip baru sudah tampil.

### Kontrol di perpustakaan dan planet

| Cara | Hasil |
| --- | --- |
| Tombol panah atau WASD | Berjalan, untuk laptop dan PC |
| Joystick di layar | Berjalan, untuk ponsel dan tablet. Dorong sedikit untuk langkah pelan |
| Ketuk lantai, tanah, atau laut | Berjalan ke titik itu, naik perahu bila menyeberang |
| Geser | Memutar pandangan |
| Ketuk pameran | Menjalankan pamerannya |
| Tombol nama rak atau pulau | Pergi ke sana |
| E di depan rak | Melihat buku di rak itu |
| Ketuk harimau | Membuatnya melompat |

Bila perangkat meminta gerakan minimal, perpindahan antar rak dan pulau terjadi seketika. Tanpa WebGL, halaman menampilkan daftar arsipnya.

### Pemeriksaan kode

```bash
npm run lint
npm run typecheck
npm test
npm run build
```

`npm run typecheck` dijalankan setelah `npm run dev` atau `npm run build` pertama, karena Next.js membuat berkas tipenya saat itu.

## Memasang di Vercel

1. Impor repositori ini di Vercel.
2. Pasang [Turso Cloud](https://vercel.com/marketplace/tursocloud) dari Vercel Marketplace dan hubungkan ke proyeknya. `TURSO_DATABASE_URL` dan `TURSO_AUTH_TOKEN` terisi otomatis. Basis data Turso yang dibuat sendiri bisa dipakai lewat `DATABASE_URL` dan `DATABASE_AUTH_TOKEN`.
3. Isi variabel lingkungan lain di atas.
4. Setelah tersambung, setiap push ke `main` otomatis ter-deploy.

Tanpa Turso, situs tetap berjalan di Vercel tetapi akun, pinjaman, dan kontribusi disimpan di penyimpanan sementara dan bisa hilang sewaktu-waktu.

## Catatan pelafalan

Setiap baris koleksi awal, juga bab pertama tiap buku, punya berkas suara sintetis di `public/suara`. Suara itu dibuat sekali dengan `edge-tts`, jadi bisa diputar di peramban apa pun. Teks Jawa, Sunda, dan Melayu memakai suara bahasanya sendiri; bahasa lain memakai suara Indonesia dan halaman memberi tahu hal itu. Kiriman warga yang belum punya rekaman dibacakan suara dari perangkat pembaca.

## Sumber dan lisensi pihak ketiga

Sumber setiap arsip tercantum di halamannya dan bisa dibuka langsung. Isi 38 buku ditulis ulang dengan bahasa kami sendiri, dan setiap buku menautkan sumber bacaannya. Fon Grenze, Plus Jakarta Sans, Noto Sans Javanese, Noto Sans Buginese, dan Noto Sans Rejang memakai SIL Open Font License. Garis pantai planet berasal dari Natural Earth, domain publik. Logo, motif, dan ilustrasi digambar untuk proyek ini.
