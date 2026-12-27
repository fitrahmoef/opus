'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useText } from '@/components/SiteContent'

export function SignUpNote({ children }: { children: React.ReactNode }) {
  const t = useText()
  const returnPath = encodeURIComponent(usePathname())
  return (
    <p className="signup-note" role="status">
      {children} <Link href={`/akun?mode=daftar&kembali=${returnPath}`}>{t('umum.daftarGratis')}</Link>
    </p>
  )
}
