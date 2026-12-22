import type { Category } from '@/lib/types'

/** Kelas CSS yang menentukan warna bilah dan motif batik tiap kategori. */
export const CATEGORY_CLASS: Record<Category, string> = {
  Naskah: 'cat-naskah',
  'Bahasa & Audio': 'cat-bahasa',
  Kriya: 'cat-kriya',
  Tradisi: 'cat-tradisi',
}
