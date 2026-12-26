import type { Metadata } from 'next'
import Link from 'next/link'
import { AccountForm } from '@/components/AccountForm'
import { ReadingDesk } from '@/components/ReadingDesk'
import { getGoogleConfig } from '@/lib/google'
import { LOAN_DAYS, MAX_LOANS } from '@/lib/loans'
import { getReader } from '@/lib/readerSession'
import { toReturnPath } from '@/lib/returnPath'
import { getText } from '@/lib/siteContent'

export const dynamic = 'force-dynamic'
interface PageProps {
  searchParams: Promise<{ kembali?: string; gagal?: string; mode?: string }>
}

export async function generateMetadata({ searchParams }: PageProps): Promise<Metadata> {
  const isNew = (await searchParams).mode === 'daftar'
  return { title: isNew ? 'Daftar' : 'Akun', robots: { index: false } }
}

export default async function AccountPage({ searchParams }: PageProps) {
  const t = await getText()
  const reader = await getReader()
  if (reader) return <ReadingDesk reader={reader} />

  const { kembali, gagal, mode } = await searchParams
  const returnPath = toReturnPath(kembali)
  const isNew = mode === 'daftar'
  const returnQuery = `kembali=${encodeURIComponent(returnPath)}`
  return (
    <div className="narrow-page account-page">
      <nav className="account-tabs" aria-label="Pilihan akun">
        <Link href={`/akun?${returnQuery}`} aria-current={isNew ? undefined : 'page'}>
          {t('akun.tabMasuk')}
        </Link>
        <Link href={`/akun?mode=daftar&${returnQuery}`} aria-current={isNew ? 'page' : undefined}>
          {t('akun.tabDaftar')}
        </Link>
      </nav>
      <h1>{isNew ? t('akun.daftarJudul') : t('akun.masukJudul')}</h1>
      <p className="lead">
        {isNew
          ? t('akun.daftarIsi', { buku: MAX_LOANS, hari: LOAN_DAYS })
          : t('akun.masukIsi')}
      </p>
      {gagal === 'google' && (
        <p className="notice" role="alert">
          {t('akun.googleGagal')}
        </p>
      )}
      {getGoogleConfig() && (
        <a className="button button-outline google-button" href={`/akun/google?${returnQuery}`}>
          {isNew ? t('akun.googleDaftar') : t('akun.googleMasuk')}
        </a>
      )}
      <AccountForm key={isNew ? 'daftar' : 'masuk'} intent={isNew ? 'daftar' : 'masuk'} returnPath={returnPath} />
    </div>
  )
}
