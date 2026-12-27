'use client'

import Link from 'next/link'
import { useCallback, useEffect, useRef, useState } from 'react'
import { useText } from '@/components/SiteContent'
import { AssetPanel } from '@/components/immersive/AssetPanel'
import { Joystick } from '@/components/immersive/Joystick'
import { StationPanel } from '@/components/immersive/StationPanel'
import { useStoredSlugs } from '@/components/useStoredSlugs'
import { createSoundscape, type Soundscape } from '@/immersive/soundscape'
import { createStage, type Stage } from '@/immersive/stage'
import { STATIONS, stepStation, type StationSlug } from '@/immersive/stations'
import type { Arrival, PlacedAsset } from '@/lib/mapPlaces'
import type { Archive } from '@/lib/types'

export type StationText = Pick<Archive, 'title' | 'region' | 'summary' | 'language' | 'speechLang' | 'contentLocal'> & {
  files?: string[]
}
export type StationTexts = Record<string, StationText>

const TOUR_ACTION_MS = 2500
const TOUR_LEAVE_MS = 9000
const SCRIPT_SAMPLE = 'ꦲꦤꦕꦫꦏ'

export interface ExplorationProps {
  texts: StationTexts
  assets: PlacedAsset[]
  // Terisi bila pengunjung datang dari halaman arsip.
  arrival: Arrival | null
}

export function Exploration({ texts, assets, arrival }: ExplorationProps) {
  const t = useText()
  const containerRef = useRef<HTMLDivElement>(null)
  const stageRef = useRef<Stage | null>(null)
  const soundRef = useRef<Soundscape | null>(null)

  const [status, setStatus] = useState<'loading' | 'ready' | 'unsupported'>('loading')
  const [hasEntered, setHasEntered] = useState(false)
  const [near, setNear] = useState<number | null>(null)
  const [nearAsset, setNearAsset] = useState<number | null>(null)
  const [touchedSlug, setTouchedSlug] = useState<string | null>(null)
  const [tourStop, setTourStop] = useState<number | null>(null)
  const [isMuted, setIsMuted] = useState(false)
  const [collected, updateCollected] = useStoredSlugs('opus:bilah')

  const total = STATIONS.length
  const stops = listStops(texts, assets, (slug) => t(`pameran.${slug}.label`))
  const currentStop = near !== null ? `pameran-${near}` : nearAsset !== null ? `aset-${nearAsset}` : ''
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
    const soundStart = new AbortController()

    // Peramban hanya mengizinkan suara setelah pengunjung menekan sesuatu di situs ini.
    function startSound() {
      soundStart.abort()
      soundRef.current ??= createSoundscape()
      soundRef.current.setEnabled(true)
    }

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
          onNearAsset: setNearAsset,
          assets,
          arrival,
          onInteract: collect,
          onTakeover: () => setTourStop(null),
        })
        setStatus('ready')
        if (!arrival) return
        stageRef.current.enter()
        setHasEntered(true)
        if (navigator.userActivation?.hasBeenActive) startSound()
        else {
          const listening = { capture: true, signal: soundStart.signal }
          window.addEventListener('click', startSound, listening)
          window.addEventListener('keydown', startSound, listening)
        }
      } catch (error) {
        console.error('Adegan 3D gagal dibuat:', error)
        setStatus('unsupported')
      }
    }
    void prepare(container)

    return () => {
      isCancelled = true
      soundStart.abort()
      stageRef.current?.dispose()
      stageRef.current = null
      soundRef.current?.dispose()
      soundRef.current = null
    }
  }, [collect, assets, arrival])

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

  function travelTo(index: number, isAsset = false) {
    setTourStop(null)
    if (isAsset) stageRef.current?.travelToAsset(index)
    else stageRef.current?.travelTo(index)
  }

  function toggleSound() {
    soundRef.current?.setEnabled(isMuted)
    setIsMuted(!isMuted)
  }

  if (status === 'unsupported') {
    return (
      <div className="narrow-page">
        <h1>{t('jelajah.tanpa3dJudul')}</h1>
        <p className="lead">{t('jelajah.tanpa3dIsi')}</p>
        <ul className="stage-fallback">
          {STATIONS.filter(({ slug }) => texts[slug]).map(({ slug }) => (
            <li key={slug}>
              <Link href={`/arsip/${slug}`}>{texts[slug].title}</Link>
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
      {status === 'loading' && <p className="stage-loading">{t('jelajah.memuat')}</p>}

      {status === 'ready' && !hasEntered && (
        <div className="stage-intro">
          <h1>{t('jelajah.judul')}</h1>
          <p>{t('jelajah.pengantar')}</p>
          <div className="actions">
            <button type="button" className="button button-light" onClick={() => enter(false)}>
              {t('jelajah.mulai')}
            </button>
            <button type="button" className="button button-ghost" onClick={() => enter(true)}>
              {t('jelajah.tonton')}
            </button>
          </div>
        </div>
      )}

      {hasEntered && (
        <>
          <div className="stage-tools">
            <p role="status">
              {t('jelajah.bilah', { didapat: collectedCount, semua: total })}
            </p>
            <button
              type="button"
              className="button button-ghost"
              aria-pressed={isTouring}
              onClick={() => setTourStop(isTouring ? null : (near ?? 0))}
            >
              {isTouring ? t('jelajah.hentikanTur') : t('jelajah.tur')}
            </button>
            <button type="button" className="button button-ghost" onClick={toggleSound}>
              {isMuted ? t('jelajah.suaraNyala') : t('jelajah.suaraMati')}
            </button>
          </div>

          <div className="stage-dock">
            <Joystick onMove={(sideways, forward) => stageRef.current?.steer(sideways, forward)} />
            {station !== null && near !== null ? (
              <StationPanel
                key={station.slug}
                slug={station.slug}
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
            ) : nearAsset !== null ? (
              <AssetPanel key={assets[nearAsset].id} asset={assets[nearAsset]} />
            ) : (
              <p className="stage-controls">
                <span className="for-keyboard">{t('jelajah.petunjukLaptop')}</span>
                <span className="for-touch">{t('jelajah.petunjukPonsel')}</span> {t('jelajah.petunjukLain')}
              </p>
            )}
          </div>

          <nav className="stage-stops" aria-label="Pameran dan provinsi">
            <select
              aria-label={t('jelajah.pilihProvinsi')}
              value={currentStop}
              onChange={(event) => {
                const [kind, index] = event.target.value.split('-')
                travelTo(Number(index), kind === 'aset')
              }}
            >
              <option value="" disabled>
                {t('jelajah.pilihProvinsi')}
              </option>
              {stops.map(({ value, label }) => (
                <option key={value} value={value}>
                  {label}
                </option>
              ))}
            </select>
            {STATIONS.map(({ slug }, index) => (
              <button
                key={slug}
                type="button"
                aria-current={index === near ? 'step' : undefined}
                data-collected={collected.includes(slug)}
                onClick={() => travelTo(index)}
              >
                {t(`pameran.${slug}.label`)}
                {collected.includes(slug) && <span className="visually-hidden"> (sudah didapat)</span>}
              </button>
            ))}
          </nav>
        </>
      )}
    </section>
  )
}

function listStops(texts: StationTexts, assets: PlacedAsset[], labelOf: (slug: StationSlug) => string) {
  const stations = STATIONS.map(({ slug }, index) => ({
    value: `pameran-${index}`,
    region: texts[slug]?.region ?? null,
    name: labelOf(slug),
  }))
  const places = assets.map(({ region, name }, index) => ({ value: `aset-${index}`, region, name }))
  return [...stations, ...places]
    .map(({ value, region, name }) => ({ value, label: region ? `${region}: ${name}` : name }))
    .sort((a, b) => a.label.localeCompare(b.label, 'id'))
}
