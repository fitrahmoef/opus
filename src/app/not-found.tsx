import Link from 'next/link'

export default function NotFound() {
  return (
    <div className="narrow-page">
      <h1>Bilah ini tidak ada di koleksi</h1>
      <p className="lead">Alamatnya mungkin salah ketik, atau arsipnya belum disetujui kurator.</p>
      <Link className="button" href="/">
        Lihat koleksi
      </Link>
    </div>
  )
}
