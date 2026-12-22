import Link from 'next/link'

export function SiteFooter() {
  return (
    <footer className="site-footer">
      <p>
        Tahu cerita, ungkapan, atau tradisi yang belum ada di sini?{' '}
        <Link href="/kontribusi">Kirim ke koleksi</Link>
      </p>
      <p>Opus, perpustakaan budaya daerah. IT Competition 2026.</p>
    </footer>
  )
}
