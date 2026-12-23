'use client'

import { useCallback, useMemo, useSyncExternalStore } from 'react'

const CHANGE_EVENT = 'opus:simpanan-berubah'

function subscribe(onChange: () => void) {
  window.addEventListener('storage', onChange)
  window.addEventListener(CHANGE_EVENT, onChange)
  return () => {
    window.removeEventListener('storage', onChange)
    window.removeEventListener(CHANGE_EVENT, onChange)
  }
}

function readStorage(key: string): string {
  try {
    return localStorage.getItem(key) ?? '[]'
  } catch {
    // Penyimpanan bisa diblokir oleh pengaturan privasi peramban.
    return '[]'
  }
}

function parseSlugs(raw: string): string[] {
  try {
    const value: unknown = JSON.parse(raw)
    return Array.isArray(value) ? value.filter((item) => typeof item === 'string') : []
  } catch {
    return []
  }
}

/** Daftar slug yang bertahan di peramban dan selaras antar komponen maupun tab. */
export function useStoredSlugs(key: string) {
  const raw = useSyncExternalStore(
    subscribe,
    () => readStorage(key),
    () => '[]',
  )
  const slugs = useMemo(() => parseSlugs(raw), [raw])

  const updateSlugs = useCallback(
    (update: (current: string[]) => string[]) => {
      try {
        localStorage.setItem(key, JSON.stringify(update(parseSlugs(readStorage(key)))))
      } catch (error) {
        console.error('Simpanan tidak bisa ditulis:', error)
      }
      window.dispatchEvent(new Event(CHANGE_EVENT))
    },
    [key],
  )

  return [slugs, updateSlugs] as const
}
