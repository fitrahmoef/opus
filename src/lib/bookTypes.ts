export const GENRES = ['Cerita rakyat', 'Sejarah', 'Tradisi'] as const
export type Genre = (typeof GENRES)[number]

export interface Chapter {
  title: string
  /** Paragraf dipisah satu baris kosong. */
  text: string
}

export interface Book {
  slug: string
  title: string
  province: string
  genre: Genre
  summary: string
  chapters: Chapter[]
  source?: { name: string; url: string }
}

/** Yang dikirim ke ruang 3D. Isi buku tidak ikut supaya hanya peminjam yang menerimanya. */
export type BookCard = Pick<Book, 'slug' | 'title' | 'province' | 'genre' | 'summary'>
