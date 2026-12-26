import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { borrow, giveBack } from '@/app/buku/actions'
import { findBook } from '@/data/books'
import type { Book } from '@/lib/bookTypes'
import { GENRE_CLASS } from '@/lib/category'
import { getDatabase } from '@/lib/db'
import { listLoans, LOAN_DAYS, MAX_LOANS } from '@/lib/loans'
import { bookNarration } from '@/lib/narration'
import { getReader } from '@/lib/readerSession'
import { formatDate } from '@/lib/text'

export const dynamic = 'force-dynamic'

interface PageProps {
  params: Promise<{ slug: string }>
  searchParams: Promise<{ penuh?: string }>
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const book = findBook((await params).slug)
  return book ? { title: book.title, description: book.summary } : { title: 'Buku tidak ada' }
}

export default async function BookPage({ params, searchParams }: PageProps) {
  const book = findBook((await params).slug)
  if (!book) notFound()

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
            Kembali ke rak
          </Link>
          <h1>{book.title}</h1>
          <p>{book.summary}</p>
        </div>
      </header>
      <div className="motif-band" aria-hidden="true" />

      <div className="archive-body">
        <div className="book-pages">
          <div className="recording">
            <p>Dengarkan bab pertama (suara sintetis)</p>
            <audio controls preload="none" src={bookNarration(book.slug)} />
          </div>
          {openChapters.map((chapter) => (
            <section key={chapter.title}>
              <h2>{chapter.title}</h2>
              {chapter.text.split('\n\n').map((paragraph) => (
                <p key={paragraph}>{paragraph}</p>
              ))}
            </section>
          ))}
          {!loan && (
            <div className="book-gate">
              <h2>Lanjutannya ada di dalam buku</h2>
              <p>
                Pinjam untuk membaca {book.chapters.length - 1} bab berikutnya dan mengunduh PDF-nya. Lama pinjam{' '}
                {LOAN_DAYS} hari.
              </p>
              <BorrowForm slug={book.slug} label={reader ? 'Pinjam buku' : 'Masuk untuk meminjam'} />
            </div>
          )}
        </div>

        <aside className="archive-side">
          {isFull && (
            <p className="notice" role="alert">
              Kamu sudah meminjam {MAX_LOANS} buku. <Link href="/akun">Kembalikan salah satu</Link> dulu.
            </p>
          )}
          <BookFacts book={book} />
          {loan && (
            <div className="side-actions">
              <p>Dipinjam sampai {formatDate(loan.dueAt)}</p>
              <a className="button" href={`/buku/${book.slug}/unduh`} download>
                Unduh PDF
              </a>
              <form action={giveBack}>
                <input type="hidden" name="slug" value={book.slug} />
                <button className="button button-outline">Kembalikan</button>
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

function BookFacts({ book }: { book: Book }) {
  return (
    <section className="provenance">
      <h2>Tentang buku</h2>
      <dl>
        <div>
          <dt>Asal</dt>
          <dd>{book.province}</dd>
        </div>
        <div>
          <dt>Jenis</dt>
          <dd>{book.genre}</dd>
        </div>
        <div>
          <dt>Penulisan</dt>
          <dd>
            {book.genre === 'Cerita rakyat'
              ? 'Dituturkan ulang oleh tim Opus. Tiap daerah bisa punya versi berbeda.'
              : 'Ringkasan pengantar oleh tim Opus.'}
          </dd>
        </div>
        {book.source && (
          <div>
            <dt>Bacaan lanjutan</dt>
            <dd>
              <a href={book.source.url} rel="noreferrer">
                {book.source.name}
              </a>
            </dd>
          </div>
        )}
      </dl>
    </section>
  )
}
