import type { Metadata } from 'next'
import { LOAN_DAYS } from '@/lib/loans'

export const metadata: Metadata = {
  title: 'Privasi',
  description: 'Data yang disimpan Opus saat kamu masuk, meminjam buku, atau mengirim arsip.',
}

export default function PrivacyPage() {
  return (
    <div className="narrow-page privacy-page">
      <h1>Privasi di Opus</h1>
      <p className="lead">
        Katalog, bab pertama buku, dan planet bisa dibuka tanpa akun. Data baru disimpan saat kamu membuat akun,
        meminjam, atau mengirim arsip. Terakhir diperbarui 26 Desember 2026.
      </p>

      <h2>Akun pembaca</h2>
      <p>
        Akun biasa menyimpan nama pengguna dan kata sandi yang sudah diacak, sehingga kata sandi aslinya tidak bisa
        dibaca siapa pun. Bila kamu salah memasukkan kata sandi, jumlah percobaannya dicatat sebentar untuk mencegah
        penebakan.
      </p>

      <h2>Masuk dengan Google</h2>
      <p>
        Dari Google, Opus hanya menyimpan nama dan nomor pengenal akunmu, supaya pinjamanmu dikenali saat masuk lagi.
        Alamat surel tidak diminta, foto profil tidak disimpan, dan Opus tidak bisa membuka isi akun Google milikmu.
      </p>

      <h2>Pinjaman</h2>
      <p>
        Judul yang dipinjam dan tenggatnya disimpan selama masa pinjam {LOAN_DAYS} hari. Setelah lewat tenggat,
        catatannya dihapus begitu ada peminjaman berikutnya.
      </p>

      <h2>Kiriman arsip</h2>
      <p>
        Nama, tulisan, dan rekaman yang kamu kirim dibaca kurator. Bila disetujui, semuanya tampil untuk umum di halaman
        arsip, termasuk namamu sebagai kontributor.
      </p>

      <h2>Tanya Harimau</h2>
      <p>
        Tanpa pilihan AI, jawaban diambil langsung dari koleksi dan tidak ada yang dikirim ke pihak lain. Bila kamu
        mencentang AI Gemini, pertanyaanmu dan beberapa pesan sebelumnya dikirim ke Gemini API milik Google.
        Google bisa memakai dan meninjaunya untuk mengembangkan layanannya, jadi jangan menulis data pribadi di sana.
        Pilihan ini untuk usia 18 tahun ke atas.
      </p>
      <p>
        Opus tidak menyimpan isi obrolan; riwayatnya hilang saat halaman ditutup atau dimuat ulang. Untuk membatasi
        pemakaian, alamat IP dicatat sementara dalam bentuk teracak.
      </p>

      <h2>Cookie dan penyimpanan peramban</h2>
      <p>
        Opus memakai cookie hanya untuk menjaga sesi masuk. Daftar arsip tersimpan dan bilah yang kamu kumpulkan di
        planet tinggal di perangkatmu. Tidak ada iklan atau pelacak.
      </p>

      <h2>Penyimpanan dan penghapusan</h2>
      <p>
        Situs ini berjalan di Vercel dan datanya disimpan di Turso. Data tidak dijual atau dipakai untuk iklan. Untuk
        menghapus akun atau kiriman, hubungi tim lewat{' '}
        <a href="https://github.com/fitrahmoef/opus/issues">halaman Issues di GitHub</a>. Halaman itu terbuka untuk
        umum, jadi cukup tulis permintaannya tanpa data pribadi.
      </p>
    </div>
  )
}
