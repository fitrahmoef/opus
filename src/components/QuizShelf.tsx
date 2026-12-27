'use client'

import Link from 'next/link'
import { useProgress } from '@/components/Progress'
import { useText } from '@/components/SiteContent'
import { CATEGORY_CLASS } from '@/lib/category'
import type { ArchiveSummary } from '@/lib/types'

export function QuizShelf({ archives }: { archives: Pick<ArchiveSummary, 'slug' | 'title' | 'category'>[] }) {
  const t = useText()
  const { results } = useProgress()
  if (results.length === 0) return <p>{t('akun.kuisKosong')}</p>
  return (
    <ul className="card-list">
      {archives.flatMap(({ slug, title, category }) => {
        const result = results.find((item) => item.slug === slug)
        if (!result) return []
        return (
          <li key={slug} className={CATEGORY_CLASS[category]}>
            <Link href={`/kuis/${slug}`}>{title}</Link>
            <span>{t('kuis.skor', { benar: result.correct, jumlah: result.total })}</span>
          </li>
        )
      })}
    </ul>
  )
}
