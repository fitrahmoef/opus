'use client'

import { useEffect, useRef, useState } from 'react'
import { ANGKLUNG_NOTES, playAngklungNote } from '@/lib/angklungSound'

export function Angklung() {
  const contextRef = useRef<AudioContext | null>(null)
  const [ringing, setRinging] = useState<{ index: number; count: number } | null>(null)

  useEffect(() => () => void contextRef.current?.close(), [])

  function strike(index: number) {
    contextRef.current ??= new AudioContext()
    void contextRef.current.resume()
    playAngklungNote(contextRef.current, ANGKLUNG_NOTES[index].frequency)
    setRinging((previous) => ({ index, count: (previous?.count ?? 0) + 1 }))
  }

  return (
    <section className="angklung" aria-labelledby="coba-angklung">
      <h2 id="coba-angklung">Goyangkan angklungnya</h2>
      <p>Tekan satu tabung untuk satu nada. Ajak teman memegang nada yang lain.</p>
      <div className="angklung-rack">
        {ANGKLUNG_NOTES.map((note, index) => (
          <button key={note.name} type="button" onClick={() => strike(index)}>
            <svg
              key={ringing?.index === index ? ringing.count : 0}
              className={ringing?.index === index ? 'shaking' : undefined}
              viewBox="0 0 60 150"
              style={{ height: `${10.5 - index * 0.6}rem` }}
              aria-hidden="true"
            >
              <path d="M6 4v138M54 4v138M2 12h56M2 142h56" stroke="#1b1d3a" strokeWidth="4" />
              <path d="M13 62q6-10 12 0v72H13zM32 24q7-12 14 0v110H32z" fill="#ebcf86" stroke="#1b1d3a" strokeWidth="3" />
              <path d="M13 100h12M32 84h14" stroke="#1b1d3a" strokeWidth="2" />
            </svg>
            {note.name}
          </button>
        ))}
      </div>
    </section>
  )
}
