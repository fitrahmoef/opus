import Link from 'next/link'
import { leaveAccount } from '@/app/akun/actions'
import { giveBack } from '@/app/buku/actions'
import { QuizShelf } from '@/components/QuizShelf'
import { SavedShelf } from '@/components/SavedShelf'
import type { Translate } from '@/data/siteText'
import { listArchives } from '@/lib/archives'
import { loadShelves } from '@/lib/books'
import type { Book } from '@/lib/bookTypes'
import { GENRE_CLASS } from '@/lib/category'
import { getDatabase } from '@/lib/db'
import { countDaysLeft, suggestBooks } from '@/lib/desk'
import { listLoans, LOAN_DAYS, MAX_LOANS } from '@/lib/loans'
import type { Reader } from '@/lib/readers'
import { getText } from '@/lib/siteContent'
import { formatDate } from '@/lib/text'

const SUGGESTION_COUNT = 4

export async function ReadingDesk({ reader }: { reader: Reader }) {
  const t = await getText()
  const db = await getDatabase()
  const [loans, archives, shelves] = await Promise.all([
    listLoans(db, reader.id),
    listArchives(db, 'verified'),
    loadShelves(db),
  ])
  const allBooks = shelves.flatMap((shelf) => shelf.books)
  const books = loans.flatMap(({ slug, dueAt }) => {
    const book = allBooks.find((item) => item.slug === slug)
    return book ? [{ book, dueAt }] : []
  })
  const freeSlots = Math.max(0, MAX_LOANS - books.length)
  const suggestions = suggestBooks(
    shelves,
    loans.map(({ slug }) => slug),
    SUGGESTION_COUNT,
  )

  return (
    <>
      <header className="archive-header desk-header">
        <div className="archive-heading">
          <h1>{t('akun.mejaJudul', { nama: reader.name })}</h1>
          <p>{describeDesk(t, books.length, freeSlots)}</p>
        </div>
        <form action={leaveAccount}>
          <button className="button">{t('akun.keluar')}</button>
        </form>
      </header>

      <div className="desk">
        <section aria-labelledby="dipinjam">
          <h2 id="dipinjam">{t('akun.dipinjam')}</h2>
          <ul className="desk-slots">
            {books.map(({ book, dueAt }) => (
              <LoanCard key={book.slug} book={book} dueAt={dueAt} />
            ))}
            {Array.from({ length: freeSlots }, (_, index) => (
              <li key={index} className="desk-empty">
                <Link href="/perpustakaan">{t('akun.ambilBuku')}</Link>
              </li>
            ))}
          </ul>
        </section>

        <section aria-labelledby="berikutnya">
          <h2 id="berikutnya">{t('akun.berikutnya')}</h2>
          <p>{t('akun.berikutnyaIsi')}</p>
          <ul className="card-list">
            {suggestions.map(({ slug, title, province, genre }) => (
              <li key={slug} className={GENRE_CLASS[genre]}>
                <Link href={`/buku/${slug}`}>{title}</Link>
                <span>
                  {province}, {genre.toLowerCase()}
                </span>
              </li>
            ))}
          </ul>
        </section>

        <section aria-labelledby="simpanan">
          <h2 id="simpanan">{t('akun.simpanan')}</h2>
          <SavedShelf
            archives={archives.map(({ slug, title, region, category }) => ({ slug, title, region, category }))}
          />
        </section>

        <section aria-labelledby="hasil-kuis">
          <h2 id="hasil-kuis">{t('akun.kuis')}</h2>
          <QuizShelf archives={archives.map(({ slug, title, category }) => ({ slug, title, category }))} />
        </section>
      </div>
    </>
  )
}

function describeDesk(t: Translate, loanCount: number, freeSlots: number): string {
  if (loanCount === 0) return t('akun.mejaKosong', { buku: MAX_LOANS, hari: LOAN_DAYS })
  if (freeSlots === 0) return t('akun.mejaPenuh')
  return t('akun.mejaTerisi', { jumlah: loanCount, sisa: freeSlots })
}

function LoanCard({ book, dueAt }: { book: Book; dueAt: number }) {
  const daysLeft = countDaysLeft(dueAt)
  return (
    <li className={`desk-book ${GENRE_CLASS[book.genre]}`}>
      <div className="desk-cover" aria-hidden="true" />
      <div className="desk-details">
        <h3>
          <Link href={`/buku/${book.slug}`}>{book.title}</Link>
        </h3>
        <p>
          {book.province}, {book.chapters.length} bab
        </p>
        <div className="desk-due" data-soon={daysLeft <= 2}>
          <p>
            <strong>{daysLeft <= 1 ? 'Hari terakhir' : `Sisa ${daysLeft} hari`}</strong>, sampai {formatDate(dueAt)}
          </p>
          <div className="desk-days" aria-hidden="true">
            {Array.from({ length: LOAN_DAYS }, (_, day) => (
              <span key={day} data-left={day < daysLeft} />
            ))}
          </div>
        </div>
        <div className="actions">
          <Link className="button" href={`/buku/${book.slug}`} aria-label={`Baca ${book.title}`}>
            Baca
          </Link>
          <a
            className="button button-outline"
            href={`/buku/${book.slug}/unduh`}
            aria-label={`Unduh PDF ${book.title}`}
            download
          >
            Unduh PDF
          </a>
          <form action={giveBack}>
            <input type="hidden" name="slug" value={book.slug} />
            <button className="button button-outline" aria-label={`Kembalikan ${book.title}`}>
              Kembalikan
            </button>
          </form>
        </div>
      </div>
    </li>
  )
}
