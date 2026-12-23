import type { Metadata } from 'next'
import Link from 'next/link'
import { leaveAccount } from '@/app/akun/actions'
import { giveBack } from '@/app/buku/actions'
import { AccountForm } from '@/components/AccountForm'
import { findBook } from '@/data/books'
import { GENRE_CLASS } from '@/lib/category'
import { getDatabase } from '@/lib/db'
import { getGoogleConfig } from '@/lib/google'
import { listLoans, LOAN_DAYS, MAX_LOANS } from '@/lib/loans'
import { getReader } from '@/lib/readerSession'
import type { Reader } from '@/lib/readers'
import { toReturnPath } from '@/lib/returnPath'
import { formatDate } from '@/lib/text'

export const dynamic = 'force-dynamic'
interface PageProps {
  searchParams: Promise<{ kembali?: string; gagal?: string; mode?: string }>
}

export async function generateMetadata({ searchParams }: PageProps): Promise<Metadata> {
  const isNew = (await searchParams).mode === 'daftar'
  return { title: isNew ? 'Daftar' : 'Akun', robots: { index: false } }
}

export default async function AccountPage({ searchParams }: PageProps) {
  const reader = await getReader()
  if (reader) return <LoanShelf reader={reader} />

  const { kembali, gagal, mode } = await searchParams
  const returnPath = toReturnPath(kembali)
  const isNew = mode === 'daftar'
  const returnQuery = `kembali=${encodeURIComponent(returnPath)}`
  return (
    <div className="narrow-page account-page">
      <nav className="account-tabs" aria-label="Pilihan akun">
        <Link href={`/akun?${returnQuery}`} aria-current={isNew ? undefined : 'page'}>
          Masuk
        </Link>
        <Link href={`/akun?mode=daftar&${returnQuery}`} aria-current={isNew ? 'page' : undefined}>
          Daftar
        </Link>
      </nav>
      <h1>{isNew ? 'Buat kartu perpustakaan' : 'Masuk ke perpustakaan'}</h1>
      <p className="lead">
        {isNew
          ? `Gratis, dan langsung bisa meminjam sampai ${MAX_LOANS} buku selama ${LOAN_DAYS} hari.`
          : 'Masuk untuk melihat pinjamanmu atau mengambil buku baru.'}
      </p>
      {gagal === 'google' && (
        <p className="notice" role="alert">
          Masuk dengan Google belum berhasil. Coba lagi, atau pakai nama pengguna.
        </p>
      )}
      {getGoogleConfig() && (
        <a className="button button-outline google-button" href={`/akun/google?${returnQuery}`}>
          {isNew ? 'Daftar dengan Google' : 'Masuk dengan Google'}
        </a>
      )}
      <AccountForm key={isNew ? 'daftar' : 'masuk'} intent={isNew ? 'daftar' : 'masuk'} returnPath={returnPath} />
    </div>
  )
}

async function LoanShelf({ reader }: { reader: Reader }) {
  const loans = await listLoans(await getDatabase(), reader.id)
  const books = loans.flatMap(({ slug, dueAt }) => {
    const book = findBook(slug)
    return book ? [{ book, dueAt }] : []
  })

  return (
    <div className="narrow-page">
      <div className="curator-heading">
        <h1>Pinjaman {reader.name}</h1>
        <form action={leaveAccount}>
          <button className="button button-outline">Keluar</button>
        </form>
      </div>
      <p className="lead">
        {books.length} dari {MAX_LOANS} buku. Buku kembali sendiri ke rak setelah tenggat.
      </p>
      <ul className="loan-list">
        {books.map(({ book, dueAt }) => (
          <li key={book.slug} className={GENRE_CLASS[book.genre]}>
            <div>
              <h2>
                <Link href={`/buku/${book.slug}`}>{book.title}</Link>
              </h2>
              <p>
                {book.province}, sampai {formatDate(dueAt)}
              </p>
            </div>
            <form action={giveBack}>
              <input type="hidden" name="slug" value={book.slug} />
              <button className="button button-outline">Kembalikan</button>
            </form>
          </li>
        ))}
      </ul>
      <Link className="button" href="/perpustakaan">
        Pilih buku di rak
      </Link>
    </div>
  )
}
