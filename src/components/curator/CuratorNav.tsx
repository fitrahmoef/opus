'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { logout } from '@/app/kurator/actions'

const SECTIONS = [
  { href: '/kurator', label: 'Antrean' },
  { href: '/kurator/arsip', label: 'Arsip' },
  { href: '/kurator/buku', label: 'Buku' },
  { href: '/kurator/peta', label: 'Peta' },
  { href: '/kurator/tampilan', label: 'Tampilan' },
  { href: '/kurator/akun', label: 'Akun kurator' },
]

export function CuratorNav({ username }: { username: string }) {
  const pathname = usePathname()
  return (
    <div className="curator-bar">
      <nav aria-label="Panel kurator">
        {SECTIONS.map(({ href, label }) => {
          const isCurrent = href === '/kurator' ? pathname === href : pathname.startsWith(href)
          return (
            <Link key={href} href={href} aria-current={isCurrent ? 'page' : undefined}>
              {label}
            </Link>
          )
        })}
      </nav>
      <form action={logout}>
        <button className="button button-outline" aria-label={`Keluar dari akun ${username}`}>
          Keluar
        </button>
      </form>
    </div>
  )
}
