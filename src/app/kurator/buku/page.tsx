import type { Metadata } from 'next'
import Link from 'next/link'
import { loadShelves, MAX_BOOKS_PER_SHELF } from '@/lib/books'
import { requireCurator } from '@/lib/curatorSession'
import { getDatabase } from '@/lib/db'

export const metadata: Metadata = { title: 'Kelola buku', robots: { index: false } }

export default async function ManageBooksPage() {
  await requireCurator()
  const shelves = await loadShelves(await getDatabase())
  return (
    <div className="narrow-page">
      <div className="curator-heading">
        <h1>{shelves.reduce((sum, { books }) => sum + books.length, 0)} buku</h1>
        <Link className="button" href="/kurator/buku/baru">
          Tambah buku
        </Link>
      </div>
      {shelves.map(({ name, books }) => (
        <section key={name} className="decided">
          <h2>Rak {name}</h2>
          <p>
            {books.length} dari {MAX_BOOKS_PER_SHELF} tempat terisi
          </p>
          <ul className="curator-list">
            {books.map(({ slug, title, province, genre }) => (
              <li key={slug}>
                <span>
                  <Link href={`/kurator/buku/${slug}`}>{title}</Link>
                  <small>{province}</small>
                </span>
                <span>{genre}</span>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  )
}
