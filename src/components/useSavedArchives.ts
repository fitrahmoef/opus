'use client'

import { useMemo, useSyncExternalStore } from 'react'

const STORAGE_KEY = 'opus:tersimpan'
const CHANGE_EVENT = 'opus:tersimpan-berubah'

function subscribe(onChange: () => void) {
  window.addEventListener('storage', onChange)
  window.addEventListener(CHANGE_EVENT, onChange)
  return () => {
    window.removeEventListener('storage', onChange)
    window.removeEventListener(CHANGE_EVENT, onChange)
  }
}

function readStorage(): string {
  try {
    return localStorage.getItem(STORAGE_KEY) ?? '[]'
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

export function useSavedArchives() {
  const raw = useSyncExternalStore(subscribe, readStorage, () => '[]')
  const savedSlugs = useMemo(() => parseSlugs(raw), [raw])

  function toggleSaved(slug: string) {
    const next = savedSlugs.includes(slug)
      ? savedSlugs.filter((item) => item !== slug)
      : [...savedSlugs, slug]
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next))
    } catch (error) {
      console.error('Simpanan tidak bisa ditulis:', error)
    }
    window.dispatchEvent(new Event(CHANGE_EVENT))
  }

  return { savedSlugs, toggleSaved }
}
