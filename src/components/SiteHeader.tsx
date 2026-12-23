'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { TigerLogo } from '@/components/TigerLogo'

const NAV_ITEMS = [
  { href: '/', label: 'Koleksi' },
  { href: '/perpustakaan', label: 'Perpustakaan', shortLabel: 'Buku' },
  { href: '/jelajah', label: 'Jelajah' },
  { href: '/kontribusi', label: 'Kontribusi' },
  { href: '/akun', label: 'Akun' },
]

export function SiteHeader() {
  const pathname = usePathname()
  return (
    <header className="site-header">
      <Link href="/" className="wordmark">
        <TigerLogo className="wordmark-tiger" />
        <span className="wordmark-name">Opus</span>
      </Link>
      <nav aria-label="Utama">
        {NAV_ITEMS.map(({ href, label, shortLabel }) => {
          const isCurrent =
            href === '/' ? pathname === '/' : pathname.startsWith(href) || (shortLabel && pathname.startsWith('/buku'))
          return (
            <Link key={href} href={href} aria-current={isCurrent ? 'page' : undefined}>
              {shortLabel ? (
                <>
                  <span className="nav-long">{label}</span>
                  <span className="nav-short">{shortLabel}</span>
                </>
              ) : (
                label
              )}
            </Link>
          )
        })}
      </nav>
    </header>
  )
}
