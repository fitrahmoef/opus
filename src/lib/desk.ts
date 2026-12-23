import { SHELVES, toBookCard } from '@/data/books'
import type { BookCard } from '@/lib/bookTypes'

const DAY_MS = 24 * 60 * 60 * 1000

export function countDaysLeft(dueAt: number, now = Date.now()): number {
  return Math.max(0, Math.ceil((dueAt - now) / DAY_MS))
}

/** Satu buku dari tiap rak, mendahulukan rak yang belum dipinjam. Pilihannya berganti tiap hari. */
export function suggestBooks(loanedSlugs: readonly string[], count: number, now = Date.now()): BookCard[] {
  const day = Math.floor(now / DAY_MS)
  const isLoaned = ({ slug }: { slug: string }) => loanedSlugs.includes(slug)
  const rotated = SHELVES.map((_, index) => SHELVES[(index + day) % SHELVES.length])
  const shelves = [
    ...rotated.filter(({ books }) => !books.some(isLoaned)),
    ...rotated.filter(({ books }) => books.some(isLoaned)),
  ]
  return shelves
    .flatMap(({ books }) => {
      const available = books.filter((book) => !isLoaned(book))
      return available.length > 0 ? [toBookCard(available[day % available.length])] : []
    })
    .slice(0, count)
}
