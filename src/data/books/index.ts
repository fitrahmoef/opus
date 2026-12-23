import { BALI_NUSRA_BOOKS } from '@/data/books/baliNusra'
import { JAWA_BOOKS } from '@/data/books/jawa'
import { KALIMANTAN_BOOKS } from '@/data/books/kalimantan'
import { MALUKU_PAPUA_BOOKS } from '@/data/books/malukuPapua'
import { SULAWESI_BOOKS } from '@/data/books/sulawesi'
import { SUMATRA_BOOKS } from '@/data/books/sumatra'
import type { Book, BookCard } from '@/lib/bookTypes'

/** Satu rak untuk tiap gugus pulau, urut dari barat ke timur. */
export const SHELVES: readonly { name: string; books: readonly Book[] }[] = [
  { name: 'Sumatra', books: SUMATRA_BOOKS },
  { name: 'Jawa', books: JAWA_BOOKS },
  { name: 'Bali dan Nusa Tenggara', books: BALI_NUSRA_BOOKS },
  { name: 'Kalimantan', books: KALIMANTAN_BOOKS },
  { name: 'Sulawesi', books: SULAWESI_BOOKS },
  { name: 'Maluku dan Papua', books: MALUKU_PAPUA_BOOKS },
]

export const BOOKS: readonly Book[] = SHELVES.flatMap(({ books }) => books)

export function findBook(slug: string): Book | null {
  return BOOKS.find((book) => book.slug === slug) ?? null
}

export function toBookCard({ slug, title, province, genre, summary }: Book): BookCard {
  return { slug, title, province, genre, summary }
}
