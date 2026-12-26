import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { cache } from 'react'
import { Photo } from '@/components/Photo'
import { borrow, giveBack } from '@/app/buku/actions'
import { findBook, hasNarration } from '@/lib/books'
import type { Book } from '@/lib/bookTypes'
import { GENRE_CLASS } from '@/lib/category'
import { getDatabase } from '@/lib/db'
import { imageUrl } from '@/lib/images'
import { listLoans, LOAN_DAYS, MAX_LOANS } from '@/lib/loans'
import { bookNarration } from '@/lib/narration'
import { getReader } from '@/lib/readerSession'
import { getText, loadSiteContent } from '@/lib/siteContent'
import { formatDate } from '@/lib/text'

export const dynamic = 'force-dynamic'

interface PageProps {
  params: Promise<{ slug: string }>
  searchParams: Promise<{ penuh?: string }>
}

const loadBook = cache(async (slug: string) => findBook(await getDatabase(), slug))

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const book = await loadBook((await params).slug)
  return book ? { title: book.title, description: book.summary } : { title: 'Buku tidak ada' }
}

export default async function BookPage({ params, searchParams }: PageProps) {
  const t = await getText()
  const book = await loadBook((await params).slug)
  if (!book) notFound()

  const cover = imageUrl((await loadSiteContent()).images, `buku/${book.slug}`)
  const reader = await getReader()
  const loans = reader ? await listLoans(await getDatabase(), reader.id) : []
  const loan = loans.find(({ slug }) => slug === book.slug)
  const isFull = (await searchParams).penuh === '1' && !loan
  const openChapters = loan ? book.chapters : book.chapters.slice(0, 1)

  return (
    <article className={GENRE_CLASS[book.genre]}>
      <header className="archive-header">
        <div className="archive-heading">
          <Link href="/perpustakaan" className="back-link">
            {t('buku.kembali')}
          </Link>
          <h1>{book.title}</h1>
          <p>{book.summary}</p>
        </div>
      </header>
      <div className="motif-band" aria-hidden="true" />

      <div className="archive-body">
        <div className="book-pages">
          {cover && <Photo src={cover} alt={book.title} />}
          {hasNarration(book) && (
            <div className="recording">
              <p>{t('buku.dengar')}</p>
              <audio controls preload="none" src={bookNarration(book.slug)} />
            </div>
          )}
          {openChapters.map((chapter, index) => (
            <section key={index}>
              <h2>{chapter.title}</h2>
              {chapter.text.split(/\n{2,}/).map((paragraph, position) => (
                <p key={position}>{paragraph}</p>
              ))}
            </section>
          ))}
          {!loan && (
            <div className="book-gate">
              <h2>{t('buku.lanjutanJudul')}</h2>
              <p>
                {t('buku.lanjutanIsi', { bab: book.chapters.length - 1, hari: LOAN_DAYS })}
              </p>
              <BorrowForm slug={book.slug} label={reader ? t('buku.pinjam') : t('buku.masuk')} />
            </div>
          )}
        </div>

        <aside className="archive-side">
          {isFull && (
            <p className="notice" role="alert">
              {t('buku.penuh', { jumlah: MAX_LOANS })} <Link href="/akun">{t('buku.kembalikanDulu')}</Link>
            </p>
          )}
          <BookFacts book={book} />
          {loan && (
            <div className="side-actions">
              <p>{t('buku.sampai', { tanggal: formatDate(loan.dueAt) })}</p>
              <a className="button" href={`/buku/${book.slug}/unduh`} download>
                {t('buku.unduh')}
              </a>
              <form action={giveBack}>
                <input type="hidden" name="slug" value={book.slug} />
                <button className="button button-outline">{t('buku.kembalikan')}</button>
              </form>
            </div>
          )}
        </aside>
      </div>
    </article>
  )
}

function BorrowForm({ slug, label }: { slug: string; label: string }) {
  return (
    <form action={borrow}>
      <input type="hidden" name="slug" value={slug} />
      <button className="button">{label}</button>
    </form>
  )
}

async function BookFacts({ book }: { book: Book }) {
  const t = await getText()
  return (
    <section className="provenance">
      <h2>{t('buku.tentang')}</h2>
      <dl>
        <div>
          <dt>{t('buku.asal')}</dt>
          <dd>{book.province}</dd>
        </div>
        <div>
          <dt>{t('buku.jenis')}</dt>
          <dd>{book.genre}</dd>
        </div>
        <div>
          <dt>{t('buku.penulisan')}</dt>
          <dd>
            {book.genre === 'Cerita rakyat'
              ? t('buku.penulisanCerita')
              : t('buku.penulisanLain')}
          </dd>
        </div>
        <div>
          <dt>{t('buku.sumber')}</dt>
          <dd>
            <a href={book.source.url} target="_blank" rel="noreferrer">
              {book.source.name}
            </a>
          </dd>
        </div>
      </dl>
    </section>
  )
}
