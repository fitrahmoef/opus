'use client'

import Link from 'next/link'
import { useEffect, useRef, useState } from 'react'
import { borrow } from '@/app/buku/actions'
import { useText } from '@/components/SiteContent'
import { Joystick } from '@/components/immersive/Joystick'
import { createLibraryStage, type LibraryStage } from '@/immersive/library/stage'
import type { BookCard } from '@/lib/bookTypes'

export interface LibraryHallProps {
  shelves: { name: string; books: BookCard[] }[]
  loanedSlugs: string[]
  isSignedIn: boolean
}

export function LibraryHall({ shelves, loanedSlugs, isSignedIn }: LibraryHallProps) {
  const t = useText()
  const containerRef = useRef<HTMLDivElement>(null)
  const stageRef = useRef<LibraryStage | null>(null)
  const [status, setStatus] = useState<'loading' | 'ready' | 'unsupported'>('loading')
  const [shelf, setShelf] = useState<number | null>(null)
  const [isWalking, setIsWalking] = useState(false)
  const [nearShelf, setNearShelf] = useState<number | null>(null)
  const [slug, setSlug] = useState<string | null>(null)
  const book = shelves.flatMap(({ books }) => books).find((item) => item.slug === slug)

  useEffect(() => {
    const container = containerRef.current
    if (!container) return
    let isCancelled = false

    async function prepare(host: HTMLElement) {
      const displayFont = getComputedStyle(document.documentElement).getPropertyValue('--font-display')
      // Judul digambar ke kanvas, sehingga fonnya harus sudah termuat lebih dulu.
      await Promise.all(
        [500, 600].map((weight) => document.fonts.load(`${weight} 40px ${displayFont}`)),
      ).catch(() => [])
      if (isCancelled) return
      try {
        stageRef.current = createLibraryStage(host, {
          shelves,
          displayFont: `${displayFont}, serif`,
          prefersReducedMotion: matchMedia('(prefers-reduced-motion: reduce)').matches,
          onShelf: (index) => {
            setShelf(index)
            setIsWalking(false)
          },
          onWalk: (near) => {
            setShelf(null)
            setSlug(null)
            setNearShelf(near)
            setIsWalking(true)
          },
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
    setIsWalking(false)
  }

  function putBack() {
    stageRef.current?.hold(null)
    setSlug(null)
  }

  if (status === 'unsupported') return null

  return (
    <section className="stage library-stage" aria-label="Ruang perpustakaan 3D">
      <div ref={containerRef} className="stage-canvas" aria-hidden="true" />
      {status === 'loading' && <p className="stage-loading">{t('perpustakaan.memuat')}</p>}

      {status === 'ready' && !book && (
        <div className="stage-dock">
          <Joystick onMove={(sideways, forward) => stageRef.current?.steer(sideways, forward)} />
          <div className="stage-controls">
            {shelf !== null ? (
              <p role="status">
                {t('perpustakaan.diRak', { rak: shelves[shelf].name, jumlah: shelves[shelf].books.length })}
              </p>
            ) : isWalking && nearShelf !== null ? (
              <>
                <p role="status">{t('perpustakaan.dekatRak', { rak: shelves[nearShelf].name })}</p>
                <button type="button" className="button button-light" onClick={() => goTo(nearShelf)}>
                  {t('perpustakaan.lihatBuku')}<span className="for-keyboard"> (E)</span>
                </button>
              </>
            ) : (
              <p>
                <span className="for-keyboard">{t('perpustakaan.petunjukLaptop')}</span>
                <span className="for-touch">{t('perpustakaan.petunjukPonsel')}</span> {t('perpustakaan.petunjukLain')}
              </p>
            )}
          </div>
        </div>
      )}

      {book && (
        <div className="stage-dock">
          <div className="stage-panel" role="status">
            <h2>{book.title}</h2>
            <p>
              {book.genre} dari {book.province}
            </p>
            <p>{book.summary}</p>
            {!isSignedIn && <p className="library-note">{t('perpustakaan.perluMasuk')}</p>}
            <div className="actions">
              {loanedSlugs.includes(book.slug) ? (
                <Link className="button" href={`/buku/${book.slug}`}>
                  {t('perpustakaan.lanjut')}
                </Link>
              ) : (
                <>
                  <form action={borrow}>
                    <input type="hidden" name="slug" value={book.slug} />
                    <button className="button">{t('perpustakaan.pinjam')}</button>
                  </form>
                  <Link className="button button-outline" href={`/buku/${book.slug}`}>
                    {t('perpustakaan.babPertama')}
                  </Link>
                </>
              )}
            </div>
            <div className="stage-steps">
              <button type="button" onClick={putBack}>
                {t('perpustakaan.keRak')}
              </button>
            </div>
          </div>
        </div>
      )}

      <nav className="stage-stops" aria-label="Rak">
        <button
          type="button"
          aria-current={shelf === null && !isWalking ? 'step' : undefined}
          onClick={() => goTo(null)}
        >
          {t('perpustakaan.seluruhRuang')}
        </button>
        {shelves.map(({ name }, index) => (
          <button
            key={name}
            type="button"
            aria-current={index === shelf ? 'step' : undefined}
            onClick={() => goTo(index)}
          >
            {name}
          </button>
        ))}
      </nav>
    </section>
  )
}
