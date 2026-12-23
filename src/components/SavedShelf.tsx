'use client'

import Link from 'next/link'
import { useSavedArchives } from '@/components/useSavedArchives'
import { CATEGORY_CLASS } from '@/lib/category'
import type { ArchiveSummary } from '@/lib/types'

type SavedArchive = Pick<ArchiveSummary, 'slug' | 'title' | 'region' | 'category'>

export function SavedShelf({ archives }: { archives: SavedArchive[] }) {
  const { savedSlugs } = useSavedArchives()
  const saved = archives.filter(({ slug }) => savedSlugs.includes(slug))

  if (saved.length === 0) {
    return (
      <p>
        Belum ada arsip yang disimpan. Buka <Link href="/">koleksi</Link>, lalu tekan Simpan di arsip yang ingin kamu
        baca lagi.
      </p>
    )
  }
  return (
    <ul className="card-list">
      {saved.map(({ slug, title, region, category }) => (
        <li key={slug} className={CATEGORY_CLASS[category]}>
          <Link href={`/arsip/${slug}`}>{title}</Link>
          <span>
            {region}, {category.toLowerCase()}
          </span>
        </li>
      ))}
    </ul>
  )
}
