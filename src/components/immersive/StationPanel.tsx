'use client'

import Link from 'next/link'
import { useText } from '@/components/SiteContent'
import type { StationText } from '@/components/immersive/Exploration'
import { useSpeech } from '@/components/useSpeech'
import type { StationSlug } from '@/immersive/stations'
import { splitLines } from '@/lib/text'

const SPEECH_RATE = 1

interface StationPanelProps {
  slug: StationSlug
  text: StationText | undefined
  hasTouched: boolean
  isComplete: boolean
  onAction: () => void
  onStep: (step: 1 | -1) => void
}

export function StationPanel({ slug, text, hasTouched, isComplete, onAction, onStep }: StationPanelProps) {
  const t = useText()
  const lines = splitLines(text?.contentLocal ?? '')
  const speech = useSpeech(lines, text?.speechLang ?? 'id-ID', text?.files)
  const isSpeaking = speech.state.status === 'playing'

  return (
    <div className="stage-panel">
      <h1>{text?.title ?? t(`pameran.${slug}.label`)}</h1>
      <p className="stage-summary">{text?.summary}</p>
      <p className="stage-hint" role="status">
        {t(`pameran.${slug}.${hasTouched ? 'outcome' : 'hint'}`)}
      </p>
      <div className="actions">
        <button type="button" className="button" onClick={onAction}>
          {t(`pameran.${slug}.action`)}
        </button>
        {lines.length > 0 && (
          <button
            type="button"
            className="button button-outline"
            onClick={() => (isSpeaking ? speech.stop() : speech.play(SPEECH_RATE))}
          >
            {isSpeaking ? t('jelajah.berhenti') : t('jelajah.dengar', { bahasa: text?.language ?? '' })}
          </button>
        )}
        {text && (
          <Link className="button button-outline" href={`/arsip/${slug}`}>
            {t('jelajah.bacaArsip')}
          </Link>
        )}
      </div>
      {speech.state.status === 'unavailable' && (
        <p className="stage-note">{t('jelajah.tanpaSuara')}</p>
      )}
      {isComplete && (
        <p className="stage-note">
          {t('jelajah.lengkap')} <Link href="/kontribusi">{t('jelajah.tambahBilah')}</Link>
        </p>
      )}
      <div className="stage-steps">
        <button type="button" onClick={() => onStep(-1)}>
          {t('jelajah.sebelumnya')}
        </button>
        <button type="button" onClick={() => onStep(1)}>
          {t('jelajah.berikutnya')}
        </button>
      </div>
    </div>
  )
}
