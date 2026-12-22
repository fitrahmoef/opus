'use client'

import { useEffect, useMemo, useRef, useState } from 'react'

const MAX_SECONDS = 60

interface AudioRecorderProps {
  recording: Blob | null
  onChange: (recording: Blob | null) => void
  error?: string
}

export function AudioRecorder({ recording, onChange, error }: AudioRecorderProps) {
  const recorderRef = useRef<MediaRecorder | null>(null)
  const [seconds, setSeconds] = useState(0)
  const [isRecording, setIsRecording] = useState(false)
  const [micError, setMicError] = useState<string | null>(null)
  const previewUrl = useMemo(() => (recording ? URL.createObjectURL(recording) : null), [recording])

  useEffect(() => () => void (previewUrl && URL.revokeObjectURL(previewUrl)), [previewUrl])

  useEffect(() => {
    if (!isRecording) return
    const timer = setInterval(() => setSeconds((value) => value + 1), 1000)
    const limit = setTimeout(() => recorderRef.current?.stop(), MAX_SECONDS * 1000)
    return () => {
      clearInterval(timer)
      clearTimeout(limit)
    }
  }, [isRecording])

  useEffect(
    () => () => recorderRef.current?.stream.getTracks().forEach((track) => track.stop()),
    [],
  )

  async function startRecording() {
    setMicError(null)
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true })
      const recorder = new MediaRecorder(stream, { audioBitsPerSecond: 64_000 })
      const chunks: Blob[] = []
      recorder.ondataavailable = (event) => chunks.push(event.data)
      recorder.onstop = () => {
        stream.getTracks().forEach((track) => track.stop())
        setIsRecording(false)
        onChange(new Blob(chunks, { type: recorder.mimeType }))
      }
      recorderRef.current = recorder
      recorder.start()
      setSeconds(0)
      setIsRecording(true)
    } catch (cause) {
      console.error('Mikrofon tidak bisa dipakai:', cause)
      setMicError('Mikrofon tidak bisa dipakai. Izinkan akses mikrofon, atau unggah berkas audio.')
    }
  }

  const message = error ?? micError

  return (
    <div className="field recorder">
      <p className="field-label">Rekaman pelafalan (boleh kosong)</p>
      {previewUrl ? (
        <div className="recorder-row">
          <audio controls src={previewUrl} />
          <button type="button" className="button button-outline" onClick={() => onChange(null)}>
            Hapus rekaman
          </button>
        </div>
      ) : (
        <div className="recorder-row">
          <button
            type="button"
            className="button button-outline"
            onClick={() => (isRecording ? recorderRef.current?.stop() : startRecording())}
          >
            {isRecording ? `Selesai merekam (${seconds} dari ${MAX_SECONDS} detik)` : 'Rekam suara'}
          </button>
          {!isRecording && (
            <label className="file-label">
              <span>atau unggah berkas</span>
              <input
                type="file"
                accept="audio/*"
                onChange={(event) => onChange(event.target.files?.[0] ?? null)}
              />
            </label>
          )}
        </div>
      )}
      <p className={message ? 'field-error' : 'field-hint'} role={message ? 'alert' : undefined}>
        {message ?? 'Bacakan teks daerahnya, paling lama 60 detik atau 2 MB.'}
      </p>
    </div>
  )
}
