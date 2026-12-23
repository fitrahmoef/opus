import type { Metadata } from 'next'
import Link from 'next/link'
import { LibraryLoader } from '@/components/immersive/LibraryLoader'
import { BOOKS, SHELVES, toBookCard } from '@/data/books'
import { GENRE_CLASS } from '@/lib/category'
import { getDatabase } from '@/lib/db'
import { listLoans } from '@/lib/loans'
import { getReader } from '@/lib/readerSession'

export const dynamic = 'force-dynamic'
export const metadata: Metadata = {
  title: 'Perpustakaan',
  description: 'Ruang baca 3D berisi cerita rakyat, sejarah, dan tradisi dari 38 provinsi.',
}

const SHELF_CARDS = SHELVES.map(({ name, books }) => ({ name, books: books.map(toBookCard) }))

export default async function LibraryPage() {
  const reader = await getReader()
  const loans = reader ? await listLoans(await getDatabase(), reader.id) : []

  return (
    <>
      <LibraryLoader shelves={SHELF_CARDS} loanedSlugs={loans.map(({ slug }) => slug)} isSignedIn={reader !== null} />
      <div className="book-index">
        <h1>{BOOKS.length} buku dari 38 provinsi</h1>
        {SHELF_CARDS.map(({ name, books }) => (
          <section key={name}>
            <h2>{name}</h2>
            <ul>
              {books.map((book) => (
                <li key={book.slug} className={GENRE_CLASS[book.genre]}>
                  <Link href={`/buku/${book.slug}`}>{book.title}</Link>
                  <span>
                    {book.province}, {book.genre.toLowerCase()}
                  </span>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
    </>
  )
}
