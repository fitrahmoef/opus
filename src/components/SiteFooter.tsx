'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'

export function SiteFooter() {
  // Planet 3D memenuhi layar, jadi tidak ada tempat untuk kaki halaman.
  if (usePathname() === '/jelajah') return null
  return (
    <footer className="site-footer">
      <p>
        Tahu cerita, ungkapan, atau tradisi yang belum ada di sini?{' '}
        <Link href="/kontribusi">Kirim ke koleksi</Link>
        {' · '}
        <Link href="/kurator">Panel kurator</Link>
        {' · '}
        <Link href="/privasi">Privasi</Link>
      </p>
      <p>Opus, perpustakaan budaya daerah. IT Competition 2026.</p>
    </footer>
  )
}
