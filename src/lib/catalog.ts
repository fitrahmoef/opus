import { CATEGORIES, type ArchiveSummary, type Category } from '@/lib/types'

export interface CatalogFilter {
  query: string
  category: Category | null
  region: string | null
  savedOnly: boolean
}

const normalize = (value: string) =>
  value
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()

export function parseFilter(params: URLSearchParams): CatalogFilter {
  const category = params.get('kategori')
  return {
    query: params.get('cari') ?? '',
    category: CATEGORIES.find((item) => item === category) ?? null,
    region: params.get('daerah'),
    savedOnly: params.get('tersimpan') === '1',
  }
}

export function serializeFilter(filter: CatalogFilter): string {
  const params = new URLSearchParams()
  if (filter.query) params.set('cari', filter.query)
  if (filter.category) params.set('kategori', filter.category)
  if (filter.region) params.set('daerah', filter.region)
  if (filter.savedOnly) params.set('tersimpan', '1')
  return params.toString()
}

export function filterArchives(
  archives: ArchiveSummary[],
  filter: CatalogFilter,
  savedSlugs: readonly string[],
): ArchiveSummary[] {
  const words = normalize(filter.query).split(/\s+/).filter(Boolean)

  return archives.filter((archive) => {
    if (filter.category && archive.category !== filter.category) return false
    if (filter.region && archive.region !== filter.region) return false
    if (filter.savedOnly && !savedSlugs.includes(archive.slug)) return false

    const haystack = normalize(
      [archive.title, archive.region, archive.language, archive.summary, archive.openingLine].join(' '),
    )
    return words.every((word) => haystack.includes(word))
  })
}
