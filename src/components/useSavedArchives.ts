'use client'

import { useStoredSlugs } from '@/components/useStoredSlugs'

export function useSavedArchives() {
  const [savedSlugs, updateSlugs] = useStoredSlugs('opus:tersimpan')

  function toggleSaved(slug: string) {
    updateSlugs((current) =>
      current.includes(slug) ? current.filter((item) => item !== slug) : [...current, slug],
    )
  }

  return { savedSlugs, toggleSaved }
}
