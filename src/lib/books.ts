import type { Client } from '@libsql/client'
import { BOOKS, SHELVES } from '@/data/books'
import type { Book } from '@/lib/bookTypes'
import { deleteImage } from '@/lib/images'
import { slugify } from '@/lib/text'

/** Tiap rak di ruang 3D hanya muat sepuluh buku. */
export const MAX_BOOKS_PER_SHELF = 10

export interface Shelf {
  name: string
  books: Book[]
}

export const PROVINCES = BOOKS.map(({ province }) => province)

const shelfOf = (province: string) => SHELVES.findIndex(({ books }) => books.some((book) => book.province === province))

/** Buku bawaan digabung dengan suntingan kurator. Data kosong berarti bukunya dihapus. */
export async function loadShelves(db: Client): Promise<Shelf[]> {
  const { rows } = await db.execute('SELECT slug, data FROM book_edits ORDER BY created_at')
  const edits = new Map(rows.map((row) => [String(row.slug), row.data ? (JSON.parse(String(row.data)) as Book) : null]))
  const current = [
    ...BOOKS.flatMap((book) => (edits.has(book.slug) ? [edits.get(book.slug)!] : [book])),
    ...[...edits].filter(([slug]) => !BOOKS.some((book) => book.slug === slug)).map(([, book]) => book),
  ].filter((book) => book !== null)
  return SHELVES.map(({ name }, index) => ({
    name,
    books: current.filter(({ province }) => shelfOf(province) === index),
  }))
}

export async function listBooks(db: Client): Promise<Book[]> {
  return (await loadShelves(db)).flatMap(({ books }) => books)
}

export async function findBook(db: Client, slug: string): Promise<Book | null> {
  return (await listBooks(db)).find((book) => book.slug === slug) ?? null
}

export type SaveBookResult = { slug: string } | { error: 'full' | 'missing' }

/** Slug null berarti buku baru. */
export async function saveBook(db: Client, slug: string | null, input: Omit<Book, 'slug'>): Promise<SaveBookResult> {
  const shelves = await loadShelves(db)
  const books = shelves.flatMap((shelf) => shelf.books)
  if (slug && !books.some((book) => book.slug === slug)) return { error: 'missing' }

  const neighbours = shelves[shelfOf(input.province)].books.filter((book) => book.slug !== slug)
  if (neighbours.length >= MAX_BOOKS_PER_SHELF) return { error: 'full' }

  const savedSlug = slug ?? (await findFreeSlug(db, slugify(input.title)))
  await db.execute({
    sql: `INSERT INTO book_edits (slug, data, created_at) VALUES (?, ?, ?)
      ON CONFLICT (slug) DO UPDATE SET data = excluded.data`,
    args: [savedSlug, JSON.stringify({ slug: savedSlug, ...input }), new Date().toISOString()],
  })
  return { slug: savedSlug }
}

/** Slug buku yang sudah dihapus tidak dipakai lagi, karena berkas suaranya masih ada. */
async function findFreeSlug(db: Client, base: string): Promise<string> {
  const { rows } = await db.execute('SELECT slug FROM book_edits')
  const used = new Set([...BOOKS.map(({ slug }) => slug), ...rows.map((row) => String(row.slug))])
  for (let number = 1; ; number += 1) {
    const slug = number === 1 ? base : `${base}-${number}`
    if (!used.has(slug)) return slug
  }
}

export async function removeBook(db: Client, slug: string): Promise<void> {
  await db.batch(
    [
      {
        sql: `INSERT INTO book_edits (slug, data, created_at) VALUES (?, NULL, ?)
          ON CONFLICT (slug) DO UPDATE SET data = NULL`,
        args: [slug, new Date().toISOString()],
      },
      { sql: 'DELETE FROM loans WHERE book_slug = ?', args: [slug] },
      deleteImage(`buku/${slug}`),
    ],
    'write',
  )
}

/** Suara bab pertama hanya cocok selama teks bawaannya belum disunting. */
export function hasNarration(book: Book): boolean {
  const original = BOOKS.find(({ slug }) => slug === book.slug)
  return original?.chapters[0].text === book.chapters[0].text
}
