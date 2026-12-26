import { SEED_ARCHIVES } from '@/data/seed'
import { splitLines } from '@/lib/text'
import type { Archive } from '@/lib/types'

/** Alamat berkas suara, satu untuk tiap baris teks. */
export interface Narration {
  local: string[]
  indonesian: string[]
}

type NarratedText = Pick<Archive, 'slug' | 'contentLocal' | 'contentId'>

const listFiles = (slug: string, language: string, content: string) =>
  splitLines(content).map((_, index) => `/suara/${slug}/${language}-${index + 1}.mp3`)

/** Berkas suara hanya cocok untuk teks koleksi awal yang belum disunting. */
export function findNarration({ slug, contentLocal, contentId }: NarratedText): Narration | null {
  const hasRecording = SEED_ARCHIVES.some(
    (seed) => seed.slug === slug && seed.contentLocal === contentLocal && seed.contentId === contentId,
  )
  if (!hasRecording) return null
  return {
    local: listFiles(slug, 'daerah', contentLocal),
    indonesian: listFiles(slug, 'indonesia', contentId),
  }
}

export const bookNarration = (slug: string) => `/suara/buku/${slug}.mp3`
