import type { Metadata } from 'next'
import Link from 'next/link'
import { LibraryLoader } from '@/components/immersive/LibraryLoader'
import { toBookCard } from '@/data/books'
import { loadShelves } from '@/lib/books'
import { GENRE_CLASS } from '@/lib/category'
import { getDatabase } from '@/lib/db'
import { listLoans } from '@/lib/loans'
import { getReader } from '@/lib/readerSession'
import { getText } from '@/lib/siteContent'

export const dynamic = 'force-dynamic'
export const metadata: Metadata = {
  title: 'Perpustakaan',
  description: 'Ruang baca 3D berisi cerita rakyat, sejarah, dan tradisi dari 38 provinsi.',
}

export default async function LibraryPage() {
  const t = await getText()
  const db = await getDatabase()
  const reader = await getReader()
  const [shelves, loans] = await Promise.all([loadShelves(db), reader ? listLoans(db, reader.id) : []])
  const cards = shelves.map(({ name, books }) => ({ name, books: books.map(toBookCard) }))
  const books = cards.flatMap((shelf) => shelf.books)
  const provinces = new Set(books.map(({ province }) => province))

  return (
    <>
      <LibraryLoader shelves={cards} loanedSlugs={loans.map(({ slug }) => slug)} isSignedIn={reader !== null} />
      <div className="book-index">
        <h1>{t('perpustakaan.judul', { jumlah: books.length, provinsi: provinces.size })}</h1>
        {cards.map(({ name, books }) => (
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
