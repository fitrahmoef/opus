'use client'

import Link from 'next/link'
import { useState } from 'react'
import { useSpeech } from '@/components/useSpeech'
import type { Narration } from '@/lib/narration'
import { pairLines, splitLines } from '@/lib/text'

type ReadingMode = 'local' | 'indonesian' | 'both'

interface ReaderProps {
  contentLocal: string
  contentId: string
  language: string
  speechLang: string
  audioUrl: string | null
  narration: Narration | null
}

const INDONESIAN = 'id-ID'
// Bahasa yang punya suara sintetis sendiri. Sisanya dibacakan suara Indonesia.
const VOICED_LANGUAGES = ['jv-ID', 'su-ID', 'ms-MY']

const NORMAL_RATE = 1
const SLOW_RATE = 0.7

export function Reader({ contentLocal, contentId, language, speechLang, audioUrl, narration }: ReaderProps) {
  const hasLocal = contentLocal !== ''
  const pairs = pairLines(contentLocal, contentId)
  const [mode, setMode] = useState<ReadingMode>(hasLocal ? 'local' : 'indonesian')
  const [isSlow, setIsSlow] = useState(false)
  const isLocalSpoken = mode !== 'indonesian'
  const speech = useSpeech(
    splitLines(isLocalSpoken ? contentLocal : contentId),
    isLocalSpoken ? speechLang : INDONESIAN,
    isLocalSpoken ? narration?.local : narration?.indonesian,
  )
  const rate = isSlow ? SLOW_RATE : NORMAL_RATE
  const activeLine = speech.state.status === 'playing' ? speech.state.lineIndex : null

  const modes: { value: ReadingMode; label: string }[] = [
    { value: 'local', label: `Bahasa ${language}` },
    { value: 'indonesian', label: 'Bahasa Indonesia' },
    { value: 'both', label: 'Berdampingan' },
  ]

  function changeMode(next: ReadingMode) {
    speech.stop()
    setMode(next)
  }

  return (
    <section className="reader" aria-label="Bacaan">
      {hasLocal ? (
        <div className="mode-switch" role="group" aria-label="Bahasa bacaan">
          {modes.map(({ value, label }) => (
            <button key={value} type="button" aria-pressed={mode === value} onClick={() => changeMode(value)}>
              {label}
            </button>
          ))}
        </div>
      ) : (
        <p className="notice">
          Teks bahasa daerah untuk arsip ini belum ada.{' '}
          <Link href="/kontribusi">Bantu melengkapinya</Link>
        </p>
      )}

      <div className="listen">
        {audioUrl && (
          <div className="recording">
            <p>Rekaman kontributor</p>
            <audio controls preload="metadata" src={audioUrl} />
          </div>
        )}
        <div className="listen-controls">
          <button
            type="button"
            className="button"
            onClick={() => (activeLine === null ? speech.play(rate) : speech.stop())}
          >
            {activeLine === null ? 'Bacakan semua' : 'Berhenti'}
          </button>
          <label className="check">
            <input type="checkbox" checked={isSlow} onChange={(event) => setIsSlow(event.target.checked)} />
            Pelan
          </label>
          <p role="status">
            {speech.state.status === 'unavailable'
              ? 'Peramban ini tidak punya suara bahasa Indonesia. Coba buka di Microsoft Edge atau Chrome Android.'
              : isLocalSpoken && !VOICED_LANGUAGES.includes(speechLang)
                ? `Dibacakan suara sintetis Indonesia. Penutur ${language} bisa melafalkannya berbeda.`
                : 'Dibacakan suara sintetis.'}
          </p>
        </div>
      </div>

      {pairs ? (
        <ol className="lines">
          {pairs.map((pair, index) => (
            <li key={index} className="line" data-active={activeLine === index}>
              <div>
                {mode !== 'indonesian' && <p className="line-local">{pair.local}</p>}
                {mode !== 'local' && (
                  <p className={mode === 'both' ? 'line-translation' : 'line-local'}>{pair.indonesian}</p>
                )}
              </div>
              <button
                type="button"
                className="line-play"
                aria-label={`Dengarkan baris ${index + 1}`}
                onClick={() => speech.play(rate, index, index)}
              >
                <svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true">
                  <path d="M3 1.5v13l11-6.5z" fill="currentColor" />
                </svg>
              </button>
            </li>
          ))}
        </ol>
      ) : (
        <div className="prose" data-columns={mode === 'both'}>
          {mode !== 'indonesian' && <TextBlock content={contentLocal} />}
          {mode !== 'local' && <TextBlock content={contentId} />}
        </div>
      )}
    </section>
  )
}

function TextBlock({ content }: { content: string }) {
  return (
    <div>
      {splitLines(content).map((line, index) => (
        <p key={index}>{line}</p>
      ))}
    </div>
  )
}
