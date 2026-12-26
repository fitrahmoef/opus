'use client'

import { useText } from '@/components/SiteContent'
import { useSavedArchives } from '@/components/useSavedArchives'

export function SaveButton({ slug }: { slug: string }) {
  const t = useText()
  const { savedSlugs, toggleSaved } = useSavedArchives()
  const isSaved = savedSlugs.includes(slug)
  return (
    <button
      type="button"
      className="button button-outline"
      aria-pressed={isSaved}
      onClick={() => toggleSaved(slug)}
    >
      <svg viewBox="0 0 16 20" width="12" height="15" aria-hidden="true">
        <path
          d="M2 1h12v17l-6-4.5L2 18z"
          fill={isSaved ? 'currentColor' : 'none'}
          stroke="currentColor"
          strokeWidth="2"
          strokeLinejoin="round"
        />
      </svg>
      {isSaved ? t('umum.tersimpan') : t('umum.simpan')}
    </button>
  )
}
