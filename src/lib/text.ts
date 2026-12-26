export function splitLines(content: string): string[] {
  return content
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean)
}

export function findUrl(text: string): string | null {
  return text.match(/https?:\/\/[^\s<>"]+[^\s<>".,;:)]/)?.[0] ?? null
}

export function slugify(title: string): string {
  const slug = title
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 60)
  return slug || 'arsip'
}

export interface LinePair {
  local: string
  indonesian: string
}

/**
 * Memasangkan baris daerah dan Indonesia. Kontribusi warga kadang jumlah barisnya
 * tidak sama, jadi null menandakan teks harus ditampilkan sebagai dua blok utuh.
 */
export function pairLines(contentLocal: string, contentId: string): LinePair[] | null {
  const local = splitLines(contentLocal)
  const indonesian = splitLines(contentId)
  if (local.length === 0 || local.length !== indonesian.length) return null
  return local.map((line, index) => ({ local: line, indonesian: indonesian[index] }))
}

const dateFormat = new Intl.DateTimeFormat('id-ID', { dateStyle: 'long', timeZone: 'Asia/Jakarta' })

export function formatDate(time: number): string {
  return dateFormat.format(time)
}
