import { toBookCard } from '@/data/books'
import type { Shelf } from '@/lib/books'
import type { BookCard } from '@/lib/bookTypes'

const DAY_MS = 24 * 60 * 60 * 1000

export function countDaysLeft(dueAt: number, now = Date.now()): number {
  return Math.max(0, Math.ceil((dueAt - now) / DAY_MS))
}

/** Satu buku dari tiap rak, mendahulukan rak yang belum dipinjam. Pilihannya berganti tiap hari. */
export function suggestBooks(
  allShelves: readonly Shelf[],
  loanedSlugs: readonly string[],
  count: number,
  now = Date.now(),
): BookCard[] {
  const day = Math.floor(now / DAY_MS)
  const isLoaned = ({ slug }: { slug: string }) => loanedSlugs.includes(slug)
  const rotated = allShelves.map((_, index) => allShelves[(index + day) % allShelves.length])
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
