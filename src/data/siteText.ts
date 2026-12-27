import { STATIONS, type StationSlug } from '@/immersive/stations'

export const TEXT_PAGES = [
  { id: 'beranda', label: 'Beranda', path: '/' },
  { id: 'umum', label: 'Menu dan kaki halaman', path: '/' },
  { id: 'arsip', label: 'Arsip', path: '/arsip/angklung' },
  { id: 'kuis', label: 'Kuis', path: '/kuis/angklung' },
  { id: 'perpustakaan', label: 'Perpustakaan', path: '/perpustakaan' },
  { id: 'buku', label: 'Buku', path: '/perpustakaan' },
  { id: 'jelajah', label: 'Jelajah', path: '/jelajah' },
  { id: 'pameran', label: 'Pameran di planet', path: '/jelajah' },
  { id: 'kontribusi', label: 'Kontribusi', path: '/kontribusi' },
  { id: 'akun', label: 'Akun', path: '/akun' },
  { id: 'tanya', label: 'Tanya Harimau', path: '/' },
  { id: 'privasi', label: 'Privasi', path: '/privasi' },
] as const
type TextPageId = (typeof TEXT_PAGES)[number]['id']

// Label di panel, lalu tulisan bawaan. Kata dalam kurung kurawal diisi angka atau nama oleh situs.
const TEXTS = {
  'umum.menuKoleksi': ['Menu koleksi', 'Koleksi'],
  'umum.menuPerpustakaan': ['Menu perpustakaan', 'Perpustakaan'],
  'umum.menuBuku': ['Menu perpustakaan di ponsel', 'Buku'],
  'umum.menuJelajah': ['Menu jelajah', 'Jelajah'],
  'umum.menuKontribusi': ['Menu kontribusi', 'Kontribusi'],
  'umum.menuAkun': ['Menu akun', 'Akun'],
  'umum.nama': ['Nama situs', 'Opus'],
  'umum.ajakan': ['Ajakan di kaki halaman', 'Tahu cerita, ungkapan, atau tradisi yang belum ada di sini?'],
  'umum.tautanKirim': ['Tautan kirim', 'Kirim ke koleksi'],
  'umum.tautanKurator': ['Tautan kurator', 'Panel kurator'],
  'umum.tautanPrivasi': ['Tautan privasi', 'Privasi'],
  'umum.kaki': ['Keterangan di kaki halaman', 'Opus, perpustakaan budaya daerah. IT Competition 2026.'],
  'umum.lencana': ['Lencana arsip', 'Terverifikasi'],
  'umum.simpan': ['Tombol simpan', 'Simpan'],
  'umum.simpanTamu': ['Ajakan daftar setelah menyimpan', 'Tersimpan di browser ini saja. Kalau mau, buat akun supaya bisa dibuka dari HP atau laptop lain.'],
  'umum.daftarGratis': ['Tautan daftar', 'Daftar gratis'],
  'umum.tersimpan': ['Tombol sudah disimpan', 'Tersimpan'],
  'umum.tidakAdaJudul': ['Judul halaman tidak ditemukan', 'Bilah ini tidak ada di koleksi'],
  'umum.tidakAdaIsi': [
    'Isi halaman tidak ditemukan',
    'Alamatnya mungkin salah ketik, atau arsipnya belum disetujui kurator.',
  ],
  'umum.lihatKoleksi': ['Tombol lihat koleksi', 'Lihat koleksi'],
  'umum.gagalJudul': ['Judul halaman gagal', 'Halaman gagal dimuat'],
  'umum.gagalIsi': ['Isi halaman gagal', 'Koneksi ke koleksi terputus. Muat ulang untuk mencoba lagi.'],
  'umum.muatUlang': ['Tombol muat ulang', 'Muat ulang'],
  'beranda.judul': ['Judul', 'Tarik satu bilah, baca satu warisan'],
  'beranda.pengantar': [
    'Pengantar',
    'Dulu pengetahuan ditoreh di daun lontar lalu diikat tali. Koleksi ini disusun dengan cara yang sama: teks bahasa daerah, terjemahan, pelafalan, dan asal-usulnya.',
  ],
  'beranda.tombolPlanet': ['Tombol ke planet', 'Jelajahi planet 3D'],
  'beranda.cari': ['Label pencarian', 'Cari di koleksi'],
  'beranda.contohCari': ['Contoh di kolom pencarian', 'Judul atau isi'],
  'beranda.daerah': ['Label daerah', 'Daerah'],
  'beranda.semuaDaerah': ['Pilihan semua daerah', 'Semua daerah'],
  'beranda.semua': ['Tombol semua kategori', 'Semua'],
  'beranda.tersimpan': ['Tombol tersimpan', 'Tersimpan ({jumlah})'],
  'beranda.hasil': ['Jumlah hasil', '{tampil} dari {semua} arsip, {provinsi} provinsi'],
  'beranda.simpananKosongJudul': ['Judul simpanan kosong', 'Belum ada simpanan'],
  'beranda.tidakCocokJudul': ['Judul tidak ada hasil', 'Tidak ada bilah yang cocok'],
  'beranda.simpananKosongIsi': [
    'Isi simpanan kosong',
    'Buka satu arsip lalu pilih Simpan agar mudah ditemukan lagi.',
  ],
  'beranda.tidakCocokIsi': [
    'Isi tidak ada hasil',
    'Coba kata lain, atau hapus filter untuk melihat seluruh koleksi.',
  ],
  'beranda.hapusFilter': ['Tombol hapus filter', 'Hapus filter'],
  'beranda.bahasa': ['Keterangan bahasa', 'Bahasa {bahasa}'],
  'beranda.bacaArsip': ['Tombol baca arsip', 'Baca arsip'],
  'beranda.ikutiKuis': ['Tombol kuis', 'Ikuti kuis'],
  'arsip.kembali': ['Tautan kembali', 'Kembali ke koleksi'],
  'arsip.kuis': ['Tombol kuis', 'Ikuti kuis'],
  'arsip.jelajah': ['Tombol ke planet', 'Lihat di planet 3D'],
  'arsip.modeDaerah': ['Pilihan bahasa daerah', 'Bahasa {bahasa}'],
  'arsip.modeIndonesia': ['Pilihan bahasa Indonesia', 'Bahasa Indonesia'],
  'arsip.modeBerdampingan': ['Pilihan berdampingan', 'Berdampingan'],
  'arsip.tanpaTeks': ['Saat teks daerah belum ada', 'Teks bahasa daerah untuk arsip ini belum ada.'],
  'arsip.bantuLengkapi': ['Tautan melengkapi', 'Bantu melengkapinya'],
  'arsip.rekaman': ['Judul rekaman', 'Rekaman kontributor'],
  'arsip.bacakan': ['Tombol bacakan', 'Bacakan semua'],
  'arsip.berhenti': ['Tombol berhenti', 'Berhenti'],
  'arsip.pelan': ['Pilihan pelan', 'Pelan'],
  'arsip.tanpaSuara': [
    'Saat suara tidak tersedia',
    'Browser ini tidak punya suara bahasa Indonesia. Coba buka di Microsoft Edge atau Chrome Android.',
  ],
  'arsip.suaraIndonesia': [
    'Keterangan suara Indonesia',
    'Dibacakan suara sintetis Indonesia. Penutur {bahasa} bisa melafalkannya berbeda.',
  ],
  'arsip.suara': ['Keterangan suara', 'Dibacakan suara sintetis.'],
  'arsip.asalUsul': ['Judul asal-usul', 'Asal-usul arsip'],
  'arsip.sumber': ['Label sumber', 'Sumber'],
  'arsip.daerah': ['Label daerah', 'Daerah'],
  'arsip.bahasa': ['Label bahasa', 'Bahasa'],
  'arsip.tahun': ['Label tahun', 'Tahun pencatatan'],
  'arsip.tahunKosong': ['Saat tahun tidak diketahui', 'Tidak diketahui pasti'],
  'arsip.lisensi': ['Label lisensi', 'Lisensi'],
  'arsip.kontributor': ['Label kontributor', 'Kontributor'],
  'arsip.catatan': ['Label catatan kurator', 'Catatan kurator'],
  'kuis.kembali': ['Tautan kembali', 'Kembali ke arsip'],
  'kuis.kosong': ['Saat kuis belum ada', 'Arsip ini belum punya kuis. Bacaannya tetap bisa dibuka.'],
  'kuis.bacaDulu': ['Judul bacaan', 'Baca dulu'],
  'kuis.mulai': ['Tombol mulai', 'Mulai {jumlah} soal'],
  'kuis.skor': ['Judul hasil', 'Benar {benar} dari {jumlah} soal'],
  'kuis.semuaBenar': ['Saat semua benar', 'Semua tepat. Lanjutkan ke arsip lain.'],
  'kuis.adaSalah': ['Saat ada yang salah', 'Cek lagi jawaban di bawah, lalu coba sekali lagi.'],
  'kuis.jawabanmu': ['Jawaban pengunjung', 'Jawabanmu: {jawaban}'],
  'kuis.jawabanBenar': ['Jawaban benar', 'Jawaban benar: {jawaban}'],
  'kuis.simpanTamu': ['Ajakan daftar setelah kuis', 'Hasil ini tersimpan di browser ini saja. Kalau mau, buat akun supaya bisa dilihat dari HP atau laptop lain.'],
  'kuis.tersimpan': ['Nilai terbaik di akun', 'Nilai terbaikmu di akun: {benar} dari {jumlah} benar.'],
  'kuis.ulangi': ['Tombol ulangi', 'Ulangi kuis'],
  'kuis.bacaArsip': ['Tombol baca arsip', 'Baca arsip'],
  'kuis.lihatKoleksi': ['Tombol lihat koleksi', 'Lihat koleksi'],
  'kuis.soal': ['Nomor soal', 'Soal {nomor} dari {jumlah}'],
  'kuis.lihatHasil': ['Tombol lihat hasil', 'Lihat hasil'],
  'kuis.berikutnya': ['Tombol soal berikutnya', 'Soal berikutnya'],
  'perpustakaan.judul': ['Judul daftar buku', '{jumlah} buku dari {provinsi} provinsi'],
  'perpustakaan.memuat': ['Saat ruang disiapkan', 'Menata buku di rak...'],
  'perpustakaan.diRak': ['Keterangan di rak', 'Rak {rak}, {jumlah} buku. Ketuk buku yang berjudul untuk mengambilnya.'],
  'perpustakaan.dekatRak': ['Keterangan dekat rak', 'Kamu di depan rak {rak}.'],
  'perpustakaan.lihatBuku': ['Tombol lihat buku', 'Lihat bukunya'],
  'perpustakaan.petunjukLaptop': ['Petunjuk di laptop', 'Jalan dengan tombol panah atau WASD.'],
  'perpustakaan.petunjukPonsel': ['Petunjuk di ponsel', 'Jalan dengan joystick.'],
  'perpustakaan.petunjukLain': ['Petunjuk lain', 'Bisa juga ketuk lantai atau pilih rak.'],
  'perpustakaan.perluMasuk': ['Pesan perlu masuk', 'Meminjam perlu masuk ke akun dulu.'],
  'perpustakaan.lanjut': ['Tombol lanjut membaca', 'Lanjut membaca'],
  'perpustakaan.pinjam': ['Tombol pinjam', 'Pinjam'],
  'perpustakaan.babPertama': ['Tombol bab pertama', 'Baca bab pertama'],
  'perpustakaan.keRak': ['Tombol kembalikan ke rak', 'Kembalikan ke rak'],
  'perpustakaan.seluruhRuang': ['Tombol seluruh ruang', 'Seluruh ruang'],
  'buku.kembali': ['Tautan kembali', 'Kembali ke rak'],
  'buku.dengar': ['Judul pemutar suara', 'Dengarkan bab pertama (suara sintetis)'],
  'buku.lanjutanJudul': ['Judul ajakan meminjam', 'Lanjutannya ada di dalam buku'],
  'buku.lanjutanIsi': [
    'Isi ajakan meminjam',
    'Pinjam untuk membaca {bab} bab berikutnya dan mengunduh PDF-nya. Lama pinjam {hari} hari.',
  ],
  'buku.pinjam': ['Tombol pinjam', 'Pinjam buku'],
  'buku.masuk': ['Tombol masuk', 'Masuk untuk meminjam'],
  'buku.penuh': ['Saat pinjaman penuh', 'Kamu sudah meminjam {jumlah} buku.'],
  'buku.kembalikanDulu': ['Tautan saat pinjaman penuh', 'Kembalikan salah satu dulu.'],
  'buku.sampai': ['Tenggat pinjaman', 'Dipinjam sampai {tanggal}'],
  'buku.unduh': ['Tombol unduh', 'Unduh PDF'],
  'buku.kembalikan': ['Tombol kembalikan', 'Kembalikan'],
  'buku.tentang': ['Judul keterangan', 'Tentang buku'],
  'buku.asal': ['Label asal', 'Asal'],
  'buku.jenis': ['Label jenis', 'Jenis'],
  'buku.penulisan': ['Label penulisan', 'Penulisan'],
  'buku.penulisanCerita': [
    'Penulisan cerita rakyat',
    'Dituturkan ulang oleh tim Opus. Tiap daerah bisa punya versi berbeda.',
  ],
  'buku.penulisanLain': ['Penulisan buku lain', 'Ringkasan pengantar oleh tim Opus.'],
  'buku.sumber': ['Label sumber', 'Sumber bacaan'],
  'jelajah.judul': ['Judul', 'Nusantara dalam satu planet'],
  'jelajah.pengantar': [
    'Pengantar',
    'Tujuh bilah lontar tersebar dari Sumatra sampai Papua. Berjalan dan berlayarlah, lalu sentuh pamerannya untuk mengumpulkan semuanya. Di antaranya ada aset budaya dari 38 provinsi. Harimau Opus ikut menemani.',
  ],
  'jelajah.mulai': ['Tombol mulai', 'Mulai berjalan'],
  'jelajah.tonton': ['Tombol tur di awal', 'Tonton tur otomatis'],
  'jelajah.memuat': ['Saat planet disiapkan', 'Menyiapkan planet...'],
  'jelajah.bilah': ['Jumlah bilah', '{didapat} dari {semua} bilah'],
  'jelajah.hentikanTur': ['Tombol hentikan tur', 'Hentikan tur'],
  'jelajah.tur': ['Tombol tur', 'Tur otomatis'],
  'jelajah.suaraNyala': ['Tombol nyalakan suara', 'Nyalakan suara'],
  'jelajah.suaraMati': ['Tombol matikan suara', 'Matikan suara'],
  'jelajah.petunjukLaptop': ['Petunjuk di laptop', 'Jalan dengan tombol panah atau WASD.'],
  'jelajah.petunjukPonsel': ['Petunjuk di ponsel', 'Jalan dengan joystick.'],
  'jelajah.petunjukLain': ['Petunjuk lain', 'Bisa juga ketuk tanah. Geser untuk melihat sekeliling.'],
  'jelajah.tanpa3dJudul': ['Judul tanpa 3D', 'Planet 3D tidak bisa dibuka di sini'],
  'jelajah.tanpa3dIsi': ['Isi tanpa 3D', 'Browser ini tidak menyediakan WebGL. Ketujuh arsipnya tetap bisa dibaca.'],
  'jelajah.dengar': ['Tombol dengar', 'Dengar bahasa {bahasa}'],
  'jelajah.berhenti': ['Tombol berhenti', 'Berhenti'],
  'jelajah.pilihProvinsi': ['Pilihan provinsi', 'Pilih provinsi'],
  'jelajah.bacaArsip': ['Tombol baca arsip', 'Baca arsip'],
  'jelajah.tanpaSuara': ['Saat suara tidak tersedia', 'Browser ini tidak punya suara bahasa Indonesia.'],
  'jelajah.lengkap': ['Saat semua bilah didapat', 'Ketujuh bilah sudah lengkap.'],
  'jelajah.tambahBilah': ['Tautan setelah lengkap', 'Tambahkan bilah dari daerahmu'],
  'jelajah.sebelumnya': ['Tombol sebelumnya', 'Sebelumnya'],
  'jelajah.berikutnya': ['Tombol berikutnya', 'Berikutnya'],
  'kontribusi.judul': ['Judul', 'Tambahkan satu bilah'],
  'kontribusi.pengantar': [
    'Pengantar',
    'Kirim ungkapan, naskah, kriya, atau tradisi dari daerahmu. Kurator memeriksa sumber dan terjemahannya sebelum terbit di koleksi.',
  ],
  'kontribusi.bagianArsip': ['Judul bagian pertama', 'Tentang arsip'],
  'kontribusi.namaArsip': ['Kolom judul', 'Judul'],
  'kontribusi.kategori': ['Kolom kategori', 'Kategori'],
  'kontribusi.pilihKategori': ['Pilihan kategori kosong', 'Pilih kategori'],
  'kontribusi.daerah': ['Kolom daerah', 'Daerah asal'],
  'kontribusi.contohDaerah': ['Contoh daerah', 'Misalnya Jawa Barat'],
  'kontribusi.bahasa': ['Kolom bahasa', 'Bahasa daerah'],
  'kontribusi.contohBahasa': ['Contoh bahasa', 'Misalnya Sunda'],
  'kontribusi.ringkasan': ['Kolom ringkasan', 'Ringkasan'],
  'kontribusi.petunjukRingkasan': ['Petunjuk ringkasan', 'Satu atau dua kalimat, 20 sampai 300 karakter'],
  'kontribusi.bagianIsi': ['Judul bagian kedua', 'Isi'],
  'kontribusi.teksDaerah': ['Kolom teks daerah', 'Teks bahasa daerah (boleh kosong)'],
  'kontribusi.petunjukTeks': [
    'Petunjuk teks daerah',
    'Tulis satu kalimat per baris. Jika jumlah baris sama dengan terjemahan, keduanya tampil berpasangan.',
  ],
  'kontribusi.teksIndonesia': ['Kolom teks Indonesia', 'Teks bahasa Indonesia'],
  'kontribusi.bagianAsal': ['Judul bagian ketiga', 'Asal-usul'],
  'kontribusi.sumber': ['Kolom sumber', 'Sumber'],
  'kontribusi.petunjukSumber': [
    'Petunjuk sumber',
    'Nama narasumber, buku, atau lembaga. Sertakan tautannya kalau ada.',
  ],
  'kontribusi.tahun': ['Kolom tahun', 'Tahun dicatat (boleh kosong)'],
  'kontribusi.lisensi': ['Kolom lisensi', 'Lisensi'],
  'kontribusi.namamu': ['Kolom nama', 'Namamu'],
  'kontribusi.petunjukNama': ['Petunjuk nama', 'Ditampilkan di halaman arsip setelah terbit'],
  'kontribusi.kirim': ['Tombol kirim', 'Kirim kontribusi'],
  'akun.masukJudul': ['Judul masuk', 'Masuk ke perpustakaan'],
  'akun.masukIsi': ['Pengantar masuk', 'Masuk untuk melihat pinjamanmu atau mengambil buku baru.'],
  'akun.daftarJudul': ['Judul daftar', 'Buat kartu perpustakaan'],
  'akun.daftarIsi': ['Pengantar daftar', 'Gratis. Kamu bisa meminjam sampai {buku} buku selama {hari} hari, serta menyimpan arsip dan hasil kuis.'],
  'akun.googleMasuk': ['Tombol masuk Google', 'Masuk dengan Google'],
  'akun.googleDaftar': ['Tombol daftar Google', 'Daftar dengan Google'],
  'akun.googleGagal': [
    'Saat Google gagal',
    'Masuk dengan Google belum berhasil. Coba lagi, atau pakai nama pengguna.',
  ],
  'akun.tabMasuk': ['Tab masuk', 'Masuk'],
  'akun.tabDaftar': ['Tab daftar', 'Daftar'],
  'akun.nama': ['Kolom nama pengguna', 'Nama pengguna'],
  'akun.namaBaru': ['Kolom nama pengguna baru', 'Pilih nama pengguna'],
  'akun.namaPetunjuk': ['Petunjuk nama pengguna', '3 sampai 20 huruf, angka, atau garis bawah'],
  'akun.sandi': ['Kolom kata sandi', 'Kata sandi'],
  'akun.sandiBaru': ['Kolom kata sandi baru', 'Buat kata sandi'],
  'akun.sandiPetunjuk': ['Petunjuk kata sandi', 'Minimal 8 karakter'],
  'akun.sandiUlang': ['Kolom ulangi kata sandi', 'Ulangi kata sandi'],
  'akun.buatAkun': ['Tombol buat akun', 'Buat akun'],
  'akun.tombolMasuk': ['Tombol masuk', 'Masuk'],
  'akun.mejaJudul': ['Judul meja baca', 'Meja baca {nama}'],
  'akun.mejaKosong': ['Saat meja kosong', 'Mejamu masih kosong. Kamu bisa meminjam {buku} buku selama {hari} hari.'],
  'akun.mejaPenuh': ['Saat meja penuh', 'Mejamu sudah penuh. Kembalikan satu buku kalau ingin mengambil yang lain.'],
  'akun.mejaTerisi': ['Saat meja terisi sebagian', '{jumlah} buku di meja, masih ada tempat untuk {sisa} lagi.'],
  'akun.keluar': ['Tombol keluar', 'Keluar'],
  'akun.dipinjam': ['Judul pinjaman', 'Sedang dipinjam'],
  'akun.ambilBuku': ['Tautan ambil buku', 'Ambil buku dari rak'],
  'akun.berikutnya': ['Judul saran bacaan', 'Bacaan berikutnya'],
  'akun.berikutnyaIsi': ['Isi saran bacaan', 'Bab pertama selalu bisa dibaca tanpa meminjam.'],
  'akun.simpanan': ['Judul arsip tersimpan', 'Arsip tersimpan'],
  'akun.kuis': ['Judul hasil kuis', 'Hasil kuis'],
  'akun.kuisKosong': ['Saat belum ada hasil kuis', 'Belum ada kuis yang selesai. Kuisnya ada di halaman arsip, dan nilai terbaikmu akan muncul di sini.'],
  'akun.simpananKosong': [
    'Saat belum ada simpanan',
    'Belum ada arsip yang disimpan. Buka koleksi, lalu tekan Simpan di arsip yang ingin kamu baca lagi.',
  ],
  'tanya.judul': ['Judul', 'Tanya Harimau'],
  'tanya.tombol': ['Tombol pembuka', 'Tanya'],
  'tanya.sapaan': ['Sapaan', 'Halo, saya Harimau Opus. Tanya soal budaya daerah atau situs ini.'],
  'tanya.contoh1': ['Contoh pertanyaan 1', 'Apa itu Dalihan Na Tolu?'],
  'tanya.contoh2': ['Contoh pertanyaan 2', 'Cerita rakyat dari Papua'],
  'tanya.contoh3': ['Contoh pertanyaan 3', 'Opus ini untuk apa?'],
  'tanya.pilihanAi': ['Pilihan AI', 'Jawab dengan AI Gemini'],
  'tanya.menunggu': ['Saat menunggu jawaban', 'Harimau membuka catatan…'],
  'tanya.kolom': ['Label kolom pertanyaan', 'Pertanyaanmu'],
  'tanya.kirim': ['Tombol kirim', 'Kirim'],
  'tanya.catatanAi': ['Catatan saat AI menyala', 'Pertanyaan dikirim ke Google dan jawabannya bisa keliru.'],
  'privasi.judul': ['Judul', 'Privasi di Opus'],
  'privasi.isi': ['Isi. Baris berawalan ## menjadi judul bagian.', `Katalog, bab pertama buku, dan planet bisa dibuka tanpa akun. Data baru disimpan di server saat kamu membuat akun, memakainya, atau mengirim arsip. Terakhir diperbarui 27 Desember 2026.

## Akun pembaca
Akun biasa menyimpan nama pengguna dan kata sandi yang sudah diacak, sehingga kata sandi aslinya tidak bisa dibaca siapa pun. Bila kamu salah memasukkan kata sandi, jumlah percobaannya dicatat sebentar untuk mencegah penebakan.

## Masuk dengan Google
Dari Google, Opus hanya menyimpan nama dan nomor pengenal akunmu, supaya pinjamanmu dikenali saat masuk lagi. Alamat surel tidak diminta, foto profil tidak disimpan, dan Opus tidak bisa membuka isi akun Google milikmu.

## Pinjaman
Judul yang dipinjam dan tenggatnya disimpan selama masa pinjam {hari} hari. Setelah lewat tenggat, catatannya dihapus begitu ada peminjaman berikutnya.

## Arsip tersimpan dan hasil kuis
Tanpa akun, arsip yang kamu simpan dan jawaban kuismu hanya tinggal di browser yang kamu pakai. Begitu kamu masuk, keduanya dipindahkan ke akun. Dari kuis, yang disimpan di akun hanya nilai terbaik.

## Kiriman arsip
Nama, tulisan, dan rekaman yang kamu kirim dibaca kurator. Bila disetujui, semuanya tampil untuk umum di halaman arsip, termasuk namamu sebagai kontributor.

## Tanya Harimau
Tanpa pilihan AI, jawaban diambil langsung dari koleksi dan tidak ada yang dikirim ke pihak lain. Bila kamu mencentang AI Gemini, pertanyaanmu dan beberapa pesan sebelumnya dikirim ke Gemini API milik Google. Google bisa memakai dan meninjaunya untuk mengembangkan layanannya, jadi jangan menulis data pribadi di sana. Sesuai syarat Google, pilihan ini untuk usia 18 tahun ke atas.

Opus tidak menyimpan isi obrolan; riwayatnya hilang saat halaman ditutup atau dimuat ulang. Untuk membatasi pemakaian, alamat IP dicatat sementara dalam bentuk teracak.

## Cookie dan penyimpanan browser
Opus memakai cookie hanya untuk menjaga sesi masuk. Penyimpanan browser dipakai untuk simpanan tanpa akun dan bilah yang kamu kumpulkan di planet. Tidak ada iklan atau pelacak.

## Penyimpanan dan penghapusan
Situs ini berjalan di Vercel dan datanya disimpan di Turso. Data tidak dijual atau dipakai untuk iklan. Untuk menghapus akun atau kiriman, hubungi tim lewat halaman Issues di GitHub, https://github.com/fitrahmoef/opus/issues. Halaman itu terbuka untuk umum, jadi cukup tulis permintaannya tanpa data pribadi.`],
} as const satisfies Record<`${TextPageId}.${string}`, readonly [label: string, text: string]>

const STATION_FIELDS = { label: 'nama pendek', hint: 'petunjuk', action: 'tombol', outcome: 'hasil' } as const
type StationField = keyof typeof STATION_FIELDS

export type TextKey = keyof typeof TEXTS | `pameran.${StationSlug}.${StationField}`

export const TEXT_ENTRIES: readonly { key: TextKey; label: string; text: string }[] = [
  ...(Object.keys(TEXTS) as (keyof typeof TEXTS)[]).map((key) => ({ key, label: TEXTS[key][0], text: TEXTS[key][1] })),
  ...STATIONS.flatMap((station) =>
    (Object.keys(STATION_FIELDS) as StationField[]).map((field) => ({
      key: `pameran.${station.slug}.${field}` as const,
      label: `${station.label}, ${STATION_FIELDS[field]}`,
      text: station[field],
    })),
  ),
]

const DEFAULTS = new Map<string, string>(TEXT_ENTRIES.map(({ key, text }) => [key, text]))

export type TextOverrides = Record<string, string>
type TextValues = Record<string, string | number>
export type Translate = (key: TextKey, values?: TextValues) => string

export const listPlaceholders = (text: string): string[] => text.match(/\{[a-z]+\}/g) ?? []

export function createTranslate(overrides: TextOverrides): Translate {
  return (key, values = {}) =>
    (overrides[key] ?? DEFAULTS.get(key) ?? '').replace(/\{([a-z]+)\}/g, (match, name: string) =>
      name in values ? String(values[name]) : match,
    )
}
