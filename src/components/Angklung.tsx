'use client'

import { useEffect, useRef, useState } from 'react'

const NOTES = [
  { name: 'Do', frequency: 523.25 },
  { name: 'Re', frequency: 587.33 },
  { name: 'Mi', frequency: 659.25 },
  { name: 'Fa', frequency: 698.46 },
  { name: 'Sol', frequency: 783.99 },
  { name: 'La', frequency: 880 },
  { name: 'Si', frequency: 987.77 },
  { name: 'Do tinggi', frequency: 1046.5 },
]
const SHAKE_HZ = 11
const RING_SECONDS = 1.1

/** Dua tabung berjarak satu oktaf, dengan getar volume meniru goyangan tangan. */
function playNote(context: AudioContext, frequency: number) {
  const now = context.currentTime
  const output = context.createGain()
  output.gain.setValueAtTime(0.0001, now)
  output.gain.exponentialRampToValueAtTime(0.25, now + 0.02)
  output.gain.exponentialRampToValueAtTime(0.0001, now + RING_SECONDS)

  const tremolo = context.createGain()
  tremolo.gain.value = 0.55
  const shake = context.createOscillator()
  const shakeDepth = context.createGain()
  shake.type = 'square'
  shake.frequency.value = SHAKE_HZ
  shakeDepth.gain.value = 0.45
  shake.connect(shakeDepth).connect(tremolo.gain)

  const tubes = [frequency, frequency / 2].map((tubeFrequency) => {
    const tube = context.createOscillator()
    tube.type = 'triangle'
    tube.frequency.value = tubeFrequency
    tube.connect(tremolo)
    return tube
  })
  tremolo.connect(output).connect(context.destination)

  for (const node of [shake, ...tubes]) {
    node.start(now)
    node.stop(now + RING_SECONDS)
  }
}

export function Angklung() {
  const contextRef = useRef<AudioContext | null>(null)
  const [ringing, setRinging] = useState<{ index: number; count: number } | null>(null)

  useEffect(() => () => void contextRef.current?.close(), [])

  function strike(index: number) {
    contextRef.current ??= new AudioContext()
    void contextRef.current.resume()
    playNote(contextRef.current, NOTES[index].frequency)
    setRinging((previous) => ({ index, count: (previous?.count ?? 0) + 1 }))
  }

  return (
    <section className="angklung" aria-labelledby="coba-angklung">
      <h2 id="coba-angklung">Goyangkan angklungnya</h2>
      <p>Tekan satu tabung untuk satu nada. Ajak teman memegang nada yang lain.</p>
      <div className="angklung-rack">
        {NOTES.map((note, index) => (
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
