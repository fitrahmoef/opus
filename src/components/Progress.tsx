'use client'

import { createContext, useContext, useEffect, useState } from 'react'
import { addToAccount, changeSaved } from '@/app/akun/progress'
import { useStoredSlugs } from '@/components/useStoredSlugs'
import type { Progress, QuizAttempt, QuizResult } from '@/lib/progress'

const MAX_ATTEMPTS = 100

interface ContextValue {
  isSignedIn: boolean
  savedSlugs: string[]
  results: QuizResult[]
  toggleSaved: (slug: string) => void
  finishQuiz: (attempt: QuizAttempt) => void
}

const ProgressContext = createContext<ContextValue | null>(null)

// Di perangkat, satu percobaan kuis ditulis sebagai "slug:0,2,1".
const toEntry = ({ slug, answers }: QuizAttempt) => `${slug}:${answers.join(',')}`
function parseEntry(entry: string): QuizAttempt {
  const [slug, answers = ''] = entry.split(':')
  return { slug, answers: answers.split(',').map(Number) }
}

interface ProgressProviderProps {
  // Null berarti pengunjung belum masuk.
  account: Progress | null
  children: React.ReactNode
}

export function ProgressProvider({ account, children }: ProgressProviderProps) {
  const [progress, setProgress] = useState(account)
  const [deviceSlugs, updateDeviceSlugs] = useStoredSlugs('opus:tersimpan')
  const [deviceQuizzes, updateDeviceQuizzes] = useStoredSlugs('opus:kuis')
  const isSignedIn = progress !== null

  // Simpanan dari sebelum masuk dipindahkan ke akun.
  useEffect(() => {
    if (!isSignedIn || deviceSlugs.length + deviceQuizzes.length === 0) return
    addToAccount({ slugs: deviceSlugs, attempts: deviceQuizzes.map(parseEntry) })
      .then((next) => {
        setProgress(next)
        updateDeviceSlugs(() => [])
        updateDeviceQuizzes(() => [])
      })
      .catch((error: unknown) => console.error('Simpanan belum bisa dipindahkan ke akun:', error))
  }, [isSignedIn, deviceSlugs, deviceQuizzes, updateDeviceSlugs, updateDeviceQuizzes])

  function markSaved(slug: string, isSaved: boolean) {
    setProgress((current) => {
      if (!current) return current
      const others = current.savedSlugs.filter((item) => item !== slug)
      return { ...current, savedSlugs: isSaved ? [...others, slug] : others }
    })
  }

  function toggleSaved(slug: string) {
    if (!progress) {
      updateDeviceSlugs((current) =>
        current.includes(slug) ? current.filter((item) => item !== slug) : [...current, slug],
      )
      return
    }
    const isSaved = !progress.savedSlugs.includes(slug)
    markSaved(slug, isSaved)
    changeSaved(slug, isSaved).catch((error: unknown) => {
      markSaved(slug, !isSaved)
      console.error('Simpanan belum bisa diubah:', error)
    })
  }

  // Bila gagal terkirim, percobaan tetap di perangkat dan dikirim lagi saat halaman dibuka.
  function finishQuiz(attempt: QuizAttempt) {
    const entry = toEntry(attempt)
    updateDeviceQuizzes((current) => [...current.filter((item) => item !== entry), entry].slice(-MAX_ATTEMPTS))
  }

  const value = {
    isSignedIn,
    savedSlugs: progress?.savedSlugs ?? deviceSlugs,
    results: progress?.results ?? [],
    toggleSaved,
    finishQuiz,
  }
  return <ProgressContext value={value}>{children}</ProgressContext>
}

export function useProgress(): ContextValue {
  const value = useContext(ProgressContext)
  if (!value) throw new Error('useProgress harus dipakai di dalam ProgressProvider')
  return value
}
