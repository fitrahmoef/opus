'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'

const NAV_ITEMS = [
  { href: '/', label: 'Koleksi' },
  { href: '/jelajah', label: 'Jelajah' },
  { href: '/kontribusi', label: 'Kontribusi' },
  { href: '/kurator', label: 'Kurator' },
]

export function SiteHeader() {
  const pathname = usePathname()
  return (
    <header className="site-header">
      <Link href="/" className="wordmark">
        Opus
      </Link>
      <nav aria-label="Utama">
        {NAV_ITEMS.map(({ href, label }) => {
          const isCurrent = href === '/' ? pathname === '/' : pathname.startsWith(href)
          return (
            <Link key={href} href={href} aria-current={isCurrent ? 'page' : undefined}>
              {label}
            </Link>
          )
        })}
      </nav>
    </header>
  )
}
