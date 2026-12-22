'use client'

import { useEffect, useRef, useState } from 'react'

const FALLBACK_LANG = 'id-ID'

export type SpeechState =
  | { status: 'idle' }
  | { status: 'playing'; lineIndex: number; isFallbackVoice: boolean }
  | { status: 'unavailable' }

const languageOf = (tag: string) => tag.replace('_', '-').split('-')[0].toLowerCase()

function pickVoice(lang: string): SpeechSynthesisVoice | undefined {
  const voices = window.speechSynthesis.getVoices()
  const findBy = (tag: string) => voices.find((voice) => languageOf(voice.lang) === languageOf(tag))
  return findBy(lang) ?? findBy(FALLBACK_LANG)
}

// Mesin suara tidak mengenal aksara daerah, jadi hanya bagian Latin yang dibacakan.
const toSpeakable = (line: string) => line.replace(/[^\p{Script=Latin}\p{P}\p{M}\d\s]/gu, '')

export function useSpeech(lines: string[], lang: string) {
  const [state, setState] = useState<SpeechState>({ status: 'idle' })
  // Membatalkan ucapan tetap memicu onend, sehingga antrean lama perlu dikenali.
  const session = useRef(0)

  useEffect(() => {
    const currentSession = session
    // Sebagian peramban baru memuat daftar suara setelah diminta pertama kali.
    window.speechSynthesis?.getVoices()
    return () => {
      currentSession.current += 1
      window.speechSynthesis?.cancel()
    }
  }, [])

  function stop() {
    session.current += 1
    window.speechSynthesis?.cancel()
    setState({ status: 'idle' })
  }

  function play(rate: number, startIndex = 0, endIndex = lines.length - 1) {
    const voice = 'speechSynthesis' in window ? pickVoice(lang) : undefined
    if (!voice) {
      setState({ status: 'unavailable' })
      return
    }

    window.speechSynthesis.cancel()
    session.current += 1
    const activeSession = session.current
    const isFallbackVoice = languageOf(voice.lang) !== languageOf(lang)

    const speakLine = (lineIndex: number) => {
      if (session.current !== activeSession) return
      if (lineIndex > endIndex) {
        setState({ status: 'idle' })
        return
      }
      const utterance = new SpeechSynthesisUtterance(toSpeakable(lines[lineIndex]))
      utterance.voice = voice
      utterance.lang = voice.lang
      utterance.rate = rate
      utterance.onend = () => speakLine(lineIndex + 1)
      utterance.onerror = () => {
        if (session.current === activeSession) setState({ status: 'unavailable' })
      }
      setState({ status: 'playing', lineIndex, isFallbackVoice })
      window.speechSynthesis.speak(utterance)
    }
    speakLine(startIndex)
  }

  return { state, play, stop }
}
