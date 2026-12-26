'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useText } from '@/components/SiteContent'

export function SiteFooter() {
  const t = useText()
  // Planet 3D memenuhi layar, jadi tidak ada tempat untuk kaki halaman.
  if (usePathname() === '/jelajah') return null
  return (
    <footer className="site-footer">
      <p>
        {t('umum.ajakan')}{' '}
        <Link href="/kontribusi">{t('umum.tautanKirim')}</Link>
        {' · '}
        <Link href="/kurator">{t('umum.tautanKurator')}</Link>
        {' · '}
        <Link href="/privasi">{t('umum.tautanPrivasi')}</Link>
      </p>
      <p>{t('umum.kaki')}</p>
    </footer>
  )
}
