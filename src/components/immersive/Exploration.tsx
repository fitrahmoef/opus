'use client'

import Link from 'next/link'
import { useCallback, useEffect, useRef, useState } from 'react'
import { Joystick } from '@/components/immersive/Joystick'
import { StationPanel } from '@/components/immersive/StationPanel'
import { useStoredSlugs } from '@/components/useStoredSlugs'
import { createSoundscape, type Soundscape } from '@/immersive/soundscape'
import { createStage, type Stage } from '@/immersive/stage'
import { STATIONS, stepStation } from '@/immersive/stations'
import type { Archive } from '@/lib/types'

export type StationText = Pick<Archive, 'title' | 'summary' | 'language' | 'speechLang' | 'contentLocal'> & {
  files?: string[]
}
export type StationTexts = Record<string, StationText>

const TOUR_ACTION_MS = 2500
const TOUR_LEAVE_MS = 9000
const SCRIPT_SAMPLE = 'ꦲꦤꦕꦫꦏ'

export function Exploration({ texts }: { texts: StationTexts }) {
  const containerRef = useRef<HTMLDivElement>(null)
  const stageRef = useRef<Stage | null>(null)
  const soundRef = useRef<Soundscape | null>(null)

  const [status, setStatus] = useState<'loading' | 'ready' | 'unsupported'>('loading')
  const [hasEntered, setHasEntered] = useState(false)
  const [near, setNear] = useState<number | null>(null)
  const [touchedSlug, setTouchedSlug] = useState<string | null>(null)
  const [tourStop, setTourStop] = useState<number | null>(null)
  const [isMuted, setIsMuted] = useState(false)
  const [collected, updateCollected] = useStoredSlugs('opus:bilah')

  const total = STATIONS.length
  const collectedCount = STATIONS.filter(({ slug }) => collected.includes(slug)).length
  const isTouring = tourStop !== null

  const collect = useCallback(
    (index: number) => {
      const { slug } = STATIONS[index]
      setTouchedSlug(slug)
      updateCollected((slugs) => (slugs.includes(slug) ? slugs : [...slugs, slug]))
    },
    [updateCollected],
  )

  useEffect(() => {
    const container = containerRef.current
    if (!container) return
    let isCancelled = false

    async function prepare(host: HTMLElement) {
      const styles = getComputedStyle(document.documentElement)
      const scriptFont = `${styles.getPropertyValue('--font-javanese')}, ${styles.getPropertyValue('--font-body')}`
      // Aksara digambar ke kanvas, sehingga fonnya harus sudah termuat lebih dulu.
      await document.fonts.load(`78px ${scriptFont}`, SCRIPT_SAMPLE).catch(() => [])
      if (isCancelled) return
      try {
        stageRef.current = createStage(host, {
          scriptFont,
          prefersReducedMotion: matchMedia('(prefers-reduced-motion: reduce)').matches,
          playNote: (frequency) => soundRef.current?.playNote(frequency),
          onNear: (index) => {
            setNear(index)
            setTouchedSlug(null)
          },
          onInteract: collect,
          onTakeover: () => setTourStop(null),
        })
        setStatus('ready')
      } catch (error) {
        console.error('Adegan 3D gagal dibuat:', error)
        setStatus('unsupported')
      }
    }
    void prepare(container)

    return () => {
      isCancelled = true
      stageRef.current?.dispose()
      stageRef.current = null
      soundRef.current?.dispose()
      soundRef.current = null
    }
  }, [collect])

  useEffect(() => {
    if (tourStop !== null) stageRef.current?.travelTo(tourStop)
  }, [tourStop])

  useEffect(() => {
    if (tourStop === null || near !== tourStop) return
    const action = setTimeout(() => {
      stageRef.current?.interact(tourStop)
      setTouchedSlug(STATIONS[tourStop].slug)
    }, TOUR_ACTION_MS)
    const leave = setTimeout(() => setTourStop(tourStop === total - 1 ? null : tourStop + 1), TOUR_LEAVE_MS)
    return () => {
      clearTimeout(action)
      clearTimeout(leave)
    }
  }, [tourStop, near, total])

  function enter(withTour: boolean) {
    // Peramban hanya mengizinkan suara setelah pengunjung menekan sesuatu.
    soundRef.current ??= createSoundscape()
    soundRef.current.setEnabled(!isMuted)
    stageRef.current?.enter()
    setHasEntered(true)
    if (withTour) setTourStop(0)
  }

  function travelTo(index: number) {
    setTourStop(null)
    stageRef.current?.travelTo(index)
  }

  function toggleSound() {
    soundRef.current?.setEnabled(isMuted)
    setIsMuted(!isMuted)
  }

  if (status === 'unsupported') {
    return (
      <div className="narrow-page">
        <h1>Planet 3D tidak bisa dibuka di sini</h1>
        <p className="lead">Peramban ini tidak menyediakan WebGL. Ketujuh arsipnya tetap bisa dibaca.</p>
        <ul className="stage-fallback">
          {STATIONS.map(({ slug, label }) => (
            <li key={slug}>
              <Link href={`/arsip/${slug}`}>{texts[slug]?.title ?? label}</Link>
            </li>
          ))}
        </ul>
      </div>
    )
  }

  const station = near === null ? null : STATIONS[near]

  return (
    <section className="stage" aria-label="Planet Nusantara 3D">
      <div ref={containerRef} className="stage-canvas" aria-hidden="true" />
      {status === 'loading' && <p className="stage-loading">Menyiapkan planet...</p>}

      {status === 'ready' && !hasEntered && (
        <div className="stage-intro">
          <h1>Nusantara dalam satu planet</h1>
          <p>
            Tujuh bilah lontar tersebar dari Sumatra sampai Papua. Berjalan dan berlayarlah, lalu sentuh
            pamerannya untuk mengumpulkan semuanya. Harimau Opus ikut menemani.
          </p>
          <div className="actions">
            <button type="button" className="button button-light" onClick={() => enter(false)}>
              Mulai berjalan
            </button>
            <button type="button" className="button button-ghost" onClick={() => enter(true)}>
              Tonton tur otomatis
            </button>
          </div>
        </div>
      )}

      {hasEntered && (
        <>
          <div className="stage-tools">
            <p role="status">
              {collectedCount} dari {total} bilah
            </p>
            <button
              type="button"
              className="button button-ghost"
              aria-pressed={isTouring}
              onClick={() => setTourStop(isTouring ? null : (near ?? 0))}
            >
              {isTouring ? 'Hentikan tur' : 'Tur otomatis'}
            </button>
            <button type="button" className="button button-ghost" onClick={toggleSound}>
              {isMuted ? 'Nyalakan suara' : 'Matikan suara'}
            </button>
          </div>

          <div className="stage-dock">
            <Joystick onMove={(sideways, forward) => stageRef.current?.steer(sideways, forward)} />
            {station !== null && near !== null ? (
              <StationPanel
                key={station.slug}
                station={station}
                text={texts[station.slug]}
                hasTouched={touchedSlug === station.slug}
                isComplete={collectedCount === total}
                onAction={() => {
                  setTourStop(null)
                  stageRef.current?.interact(near)
                  collect(near)
                }}
                onStep={(step) => travelTo(stepStation(near, step, total))}
              />
            ) : (
              <p className="stage-controls">
                <span className="for-keyboard">Jalan dengan tombol panah atau WASD.</span>
                <span className="for-touch">Jalan dengan joystick.</span> Bisa juga ketuk tanah. Geser untuk
                melihat sekeliling.
              </p>
            )}
          </div>

          <nav className="stage-stops" aria-label="Pameran">
            {STATIONS.map(({ slug, label }, index) => (
              <button
                key={slug}
                type="button"
                aria-current={index === near ? 'step' : undefined}
                data-collected={collected.includes(slug)}
                onClick={() => travelTo(index)}
              >
                {label}
                {collected.includes(slug) && <span className="visually-hidden"> (sudah didapat)</span>}
              </button>
            ))}
          </nav>
        </>
      )}
    </section>
  )
}
