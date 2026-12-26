import { detectImageMime, MAX_IMAGE_BYTES, type StoredImage } from '@/lib/images'
import type { Recording } from '@/lib/types'
import { detectAudioMime, MAX_RECORDING_BYTES } from '@/lib/validation'

export type Upload<T> = { file: T | null } | { error: string }

async function readUpload(
  value: FormDataEntryValue | null,
  maxBytes: number,
  detect: (bytes: Uint8Array) => string | null,
  messages: { tooLarge: string; unknown: string },
): Promise<Upload<{ mime: string; data: Uint8Array<ArrayBuffer> }>> {
  if (!(value instanceof File) || value.size === 0) return { file: null }
  if (value.size > maxBytes) return { error: messages.tooLarge }
  const data = new Uint8Array(await value.arrayBuffer())
  const mime = detect(data)
  return mime ? { file: { mime, data } } : { error: messages.unknown }
}

export const readRecording = (value: FormDataEntryValue | null): Promise<Upload<Recording>> =>
  readUpload(value, MAX_RECORDING_BYTES, detectAudioMime, {
    tooLarge: 'Rekaman maksimal 2 MB.',
    unknown: 'Berkas ini bukan audio yang didukung. Pakai MP3, M4A, OGG, WAV, atau WebM.',
  })

export const readImage = (value: FormDataEntryValue | null): Promise<Upload<StoredImage>> =>
  readUpload(value, MAX_IMAGE_BYTES, detectImageMime, {
    tooLarge: 'Gambar maksimal 2 MB.',
    unknown: 'Pakai gambar JPG, PNG, atau WebP.',
  })
