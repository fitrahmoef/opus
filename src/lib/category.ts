import type { Genre } from '@/lib/bookTypes'
import type { Category } from '@/lib/types'

export const CATEGORY_CLASS: Record<Category, string> = {
  Naskah: 'cat-naskah',
  'Bahasa & Audio': 'cat-bahasa',
  Kriya: 'cat-kriya',
  Tradisi: 'cat-tradisi',
}

export const GENRE_CLASS: Record<Genre, string> = {
  'Cerita rakyat': 'cat-tradisi',
  Sejarah: 'cat-naskah',
  Tradisi: 'cat-kriya',
}
