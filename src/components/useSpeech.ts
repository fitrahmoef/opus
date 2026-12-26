'use client'

import { useEffect, useRef, useState } from 'react'

const FALLBACK_LANG = 'id-ID'

export type SpeechState =
  | { status: 'idle' }
  | { status: 'playing'; lineIndex: number }
  | { status: 'unavailable' }

const languageOf = (tag: string) => tag.replace('_', '-').split('-')[0].toLowerCase()

function pickVoice(lang: string): SpeechSynthesisVoice | undefined {
  const voices = window.speechSynthesis.getVoices()
  const findBy = (tag: string) => voices.find((voice) => languageOf(voice.lang) === languageOf(tag))
  return findBy(lang) ?? findBy(FALLBACK_LANG)
}

// Mesin suara tidak mengenal aksara daerah, jadi hanya bagian Latin yang dibacakan.
const toSpeakable = (line: string) => line.replace(/[^\p{Script=Latin}\p{P}\p{M}\d\s]/gu, '')

/** Memutar berkas suara bila ada, selain itu meminta suara dari perangkat pembaca. */
export function useSpeech(lines: string[], lang: string, files: string[] = []) {
  const [state, setState] = useState<SpeechState>({ status: 'idle' })
  const audio = useRef<HTMLAudioElement | null>(null)
  // Membatalkan ucapan tetap memicu onend, sehingga antrean lama perlu dikenali.
  const session = useRef(0)

  function silence() {
    session.current += 1
    audio.current?.pause()
    window.speechSynthesis?.cancel()
  }

  useEffect(() => {
    // Sebagian peramban baru memuat daftar suara setelah diminta pertama kali.
    window.speechSynthesis?.getVoices()
    return silence
  }, [])

  function stop() {
    silence()
    setState({ status: 'idle' })
  }

  function play(rate: number, startIndex = 0, endIndex = lines.length - 1) {
    silence()
    const activeSession = session.current
    const isActive = () => session.current === activeSession

    const playLine = (lineIndex: number) => {
      if (!isActive()) return
      if (lineIndex > endIndex) {
        setState({ status: 'idle' })
        return
      }
      setState({ status: 'playing', lineIndex })
      const next = () => playLine(lineIndex + 1)
      if (files[lineIndex]) playFile(files[lineIndex], lineIndex, next)
      else speak(lineIndex, next)
    }

    const playFile = (file: string, lineIndex: number, next: () => void) => {
      // Safari hanya mengizinkan elemen yang sama dipakai lagi setelah sentuhan pertama.
      const player = (audio.current ??= new Audio())
      player.src = file
      player.playbackRate = rate
      player.onended = next
      player.play().catch(() => {
        if (isActive()) speak(lineIndex, next)
      })
    }

    const speak = (lineIndex: number, next: () => void) => {
      const voice = 'speechSynthesis' in window ? pickVoice(lang) : undefined
      if (!voice) {
        setState({ status: 'unavailable' })
        return
      }
      const utterance = new SpeechSynthesisUtterance(toSpeakable(lines[lineIndex]))
      utterance.voice = voice
      utterance.lang = voice.lang
      utterance.rate = rate
      utterance.onend = next
      utterance.onerror = () => {
        if (isActive()) setState({ status: 'unavailable' })
      }
      window.speechSynthesis.speak(utterance)
    }

    playLine(startIndex)
  }

  return { state, play, stop }
}
