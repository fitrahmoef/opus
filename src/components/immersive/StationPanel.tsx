'use client'

import Link from 'next/link'
import type { StationText } from '@/components/immersive/Exploration'
import { useSpeech } from '@/components/useSpeech'
import type { StationConfig } from '@/immersive/stations'
import { splitLines } from '@/lib/text'

const SPEECH_RATE = 1

interface StationPanelProps {
  station: StationConfig
  text: StationText | undefined
  hasTouched: boolean
  isComplete: boolean
  onAction: () => void
  onStep: (step: 1 | -1) => void
}

export function StationPanel({ station, text, hasTouched, isComplete, onAction, onStep }: StationPanelProps) {
  const lines = splitLines(text?.contentLocal ?? '')
  const speech = useSpeech(lines, text?.speechLang ?? 'id-ID', text?.files)
  const isSpeaking = speech.state.status === 'playing'

  return (
    <div className="stage-panel">
      <h1>{text?.title ?? station.label}</h1>
      <p className="stage-summary">{text?.summary}</p>
      <p className="stage-hint" role="status">
        {hasTouched ? station.outcome : station.hint}
      </p>
      <div className="actions">
        <button type="button" className="button" onClick={onAction}>
          {station.action}
        </button>
        {lines.length > 0 && (
          <button
            type="button"
            className="button button-outline"
            onClick={() => (isSpeaking ? speech.stop() : speech.play(SPEECH_RATE))}
          >
            {isSpeaking ? 'Berhenti' : `Dengar bahasa ${text?.language}`}
          </button>
        )}
        {text && (
          <Link className="button button-outline" href={`/arsip/${station.slug}`}>
            Baca arsip
          </Link>
        )}
      </div>
      {speech.state.status === 'unavailable' && (
        <p className="stage-note">Peramban ini tidak punya suara bahasa Indonesia.</p>
      )}
      {isComplete && (
        <p className="stage-note">
          Ketujuh bilah sudah lengkap. <Link href="/kontribusi">Tambahkan bilah dari daerahmu</Link>
        </p>
      )}
      <div className="stage-steps">
        <button type="button" onClick={() => onStep(-1)}>
          Sebelumnya
        </button>
        <button type="button" onClick={() => onStep(1)}>
          Berikutnya
        </button>
      </div>
    </div>
  )
}
