'use client'

import Link from 'next/link'
import { useEffect, useRef, useState } from 'react'
import { borrow } from '@/app/buku/actions'
import { createLibraryStage, type LibraryStage } from '@/immersive/library/stage'
import type { BookCard } from '@/lib/bookTypes'

export interface LibraryHallProps {
  shelves: { name: string; books: BookCard[] }[]
  loanedSlugs: string[]
  isSignedIn: boolean
}

export function LibraryHall({ shelves, loanedSlugs, isSignedIn }: LibraryHallProps) {
  const containerRef = useRef<HTMLDivElement>(null)
  const stageRef = useRef<LibraryStage | null>(null)
  const [status, setStatus] = useState<'loading' | 'ready' | 'unsupported'>('loading')
  const [shelf, setShelf] = useState<number | null>(null)
  const [slug, setSlug] = useState<string | null>(null)
  const book = shelves.flatMap(({ books }) => books).find((item) => item.slug === slug)

  useEffect(() => {
    const container = containerRef.current
    if (!container) return
    let isCancelled = false

    async function prepare(host: HTMLElement) {
      const displayFont = getComputedStyle(document.documentElement).getPropertyValue('--font-display')
      // Judul digambar ke kanvas, sehingga fonnya harus sudah termuat lebih dulu.
      await Promise.all([500, 600].map((weight) => document.fonts.load(`${weight} 40px ${displayFont}`))).catch(() => [])
      if (isCancelled) return
      try {
        stageRef.current = createLibraryStage(host, {
          shelves,
          displayFont: `${displayFont}, serif`,
          prefersReducedMotion: matchMedia('(prefers-reduced-motion: reduce)').matches,
          onShelf: setShelf,
          onBook: setSlug,
        })
        setStatus('ready')
      } catch (error) {
        console.error('Ruang perpustakaan gagal dibuat:', error)
        setStatus('unsupported')
      }
    }
    void prepare(container)

    return () => {
      isCancelled = true
      stageRef.current?.dispose()
      stageRef.current = null
    }
  }, [shelves])

  function goTo(index: number | null) {
    stageRef.current?.hold(null)
    stageRef.current?.goTo(index)
    setSlug(null)
    setShelf(index)
  }

  function putBack() {
    stageRef.current?.hold(null)
    setSlug(null)
  }

  if (status === 'unsupported') return null

  return (
    <section className="stage library-stage" aria-label="Ruang perpustakaan 3D">
      <div ref={containerRef} className="stage-canvas" aria-hidden="true" />
      {status === 'loading' && <p className="stage-loading">Menata buku di rak...</p>}

      {status === 'ready' && !book && (
        <p className="stage-controls" role="status">
          {shelf === null
            ? 'Pilih rak untuk mendekat. Geser untuk melihat sekeliling.'
            : `Rak ${shelves[shelf].name}, ${shelves[shelf].books.length} buku. Ketuk sampul untuk mengambilnya.`}
        </p>
      )}

      {book && (
        <div className="stage-panel" role="status">
          <h2>{book.title}</h2>
          <p>
            {book.genre} dari {book.province}
          </p>
          <p>{book.summary}</p>
          {!isSignedIn && <p className="library-note">Meminjam perlu masuk ke akun dulu.</p>}
          <div className="actions">
            {loanedSlugs.includes(book.slug) ? (
              <Link className="button" href={`/buku/${book.slug}`}>
                Lanjut membaca
              </Link>
            ) : (
              <>
                <form action={borrow}>
                  <input type="hidden" name="slug" value={book.slug} />
                  <button className="button">Pinjam</button>
                </form>
                <Link className="button button-outline" href={`/buku/${book.slug}`}>
                  Baca bab pertama
                </Link>
              </>
            )}
          </div>
          <div className="stage-steps">
            <button type="button" onClick={putBack}>
              Kembalikan ke rak
            </button>
          </div>
        </div>
      )}

      <nav className="stage-stops" aria-label="Rak">
        <button type="button" aria-current={shelf === null ? 'step' : undefined} onClick={() => goTo(null)}>
          Seluruh ruang
        </button>
        {shelves.map(({ name }, index) => (
          <button key={name} type="button" aria-current={index === shelf ? 'step' : undefined} onClick={() => goTo(index)}>
            {name}
          </button>
        ))}
      </nav>
    </section>
  )
}
