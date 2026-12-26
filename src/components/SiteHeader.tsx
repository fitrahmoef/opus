'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useText } from '@/components/SiteContent'
import { TigerLogo } from '@/components/TigerLogo'
import type { TextKey } from '@/data/siteText'

const NAV_ITEMS = [
  { href: '/', label: 'umum.menuKoleksi' },
  { href: '/perpustakaan', label: 'umum.menuPerpustakaan', shortLabel: 'umum.menuBuku' },
  { href: '/jelajah', label: 'umum.menuJelajah' },
  { href: '/kontribusi', label: 'umum.menuKontribusi' },
  { href: '/akun', label: 'umum.menuAkun' },
] as const satisfies readonly { href: string; label: TextKey; shortLabel?: TextKey }[]

export function SiteHeader() {
  const t = useText()
  const pathname = usePathname()
  return (
    <header className="site-header">
      <Link href="/" className="wordmark">
        <TigerLogo className="wordmark-tiger" />
        <span className="wordmark-name">{t('umum.nama')}</span>
      </Link>
      <nav aria-label="Utama">
        {NAV_ITEMS.map((item) => {
          const { href, label } = item
          const shortLabel = 'shortLabel' in item ? item.shortLabel : null
          const isCurrent =
            href === '/' ? pathname === '/' : pathname.startsWith(href) || (shortLabel && pathname.startsWith('/buku'))
          return (
            <Link key={href} href={href} aria-current={isCurrent ? 'page' : undefined}>
              {shortLabel ? (
                <>
                  <span className="nav-long">{t(label)}</span>
                  <span className="nav-short">{t(shortLabel)}</span>
                </>
              ) : (
                t(label)
              )}
            </Link>
          )
        })}
      </nav>
    </header>
  )
}
