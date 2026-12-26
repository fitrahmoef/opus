import { z } from 'zod'
import { CATEGORIES } from '@/lib/types'

export const MAX_RECORDING_BYTES = 2 * 1024 * 1024
export const LICENSES = ['Domain publik', 'CC BY 4.0', 'CC BY-SA 4.0', 'CC BY-NC 4.0'] as const

export const requiredText = (label: string, min: number, max: number) =>
  z
    .string()
    .trim()
    .min(min, `${label} minimal ${min} karakter.`)
    .max(max, `${label} maksimal ${max} karakter.`)

export const optionalText = (max: number) =>
  z
    .string()
    .trim()
    .max(max, `Maksimal ${max} karakter.`)
    .transform((value) => value || null)

const editableFields = {
  title: requiredText('Judul', 4, 100),
  summary: requiredText('Ringkasan', 20, 300),
  contentLocal: z.string().trim().max(4000, 'Teks daerah maksimal 4000 karakter.'),
  contentId: requiredText('Teks Indonesia', 10, 4000),
  sourceName: requiredText('Sumber', 4, 200),
}

export const contributionSchema = z.object({
  ...editableFields,
  category: z.enum(CATEGORIES, 'Pilih salah satu kategori.'),
  region: requiredText('Daerah', 3, 60),
  language: requiredText('Bahasa', 3, 60),
  recordedYear: z
    .string()
    .trim()
    .refine(
      (value) => value === '' || (/^\d{3,4}$/.test(value) && Number(value) <= new Date().getFullYear()),
      'Isi tahun yang sudah lewat, misalnya 1998, atau kosongkan.',
    )
    .transform((value) => (value === '' ? null : Number(value))),
  licenseType: z.enum(LICENSES, 'Pilih lisensi teks.'),
  contributorName: requiredText('Nama', 2, 80),
})

export const reviewSchema = z.object({
  ...editableFields,
  id: z.string().min(1),
  curatorNote: optionalText(500),
  decision: z.enum(['revise', 'approve', 'reject']),
})

export type ContributionInput = z.output<typeof contributionSchema>
export type ReviewInput = z.output<typeof reviewSchema>
export type FieldErrors = Record<string, string>

export function toFieldErrors(error: z.ZodError): FieldErrors {
  return Object.fromEntries(
    // Dibalik supaya pesan pertama tiap kolom yang tersisa.
    [...error.issues].reverse().map((issue) => [String(issue.path[0]), issue.message]),
  )
}

const AUDIO_SIGNATURES: { mime: string; matches: (bytes: Uint8Array) => boolean }[] = [
  { mime: 'audio/webm', matches: (b) => b[0] === 0x1a && b[1] === 0x45 && b[2] === 0xdf && b[3] === 0xa3 },
  { mime: 'audio/ogg', matches: (b) => ascii(b, 0, 4) === 'OggS' },
  { mime: 'audio/mp4', matches: (b) => ascii(b, 4, 8) === 'ftyp' },
  { mime: 'audio/wav', matches: (b) => ascii(b, 0, 4) === 'RIFF' && ascii(b, 8, 12) === 'WAVE' },
  { mime: 'audio/mpeg', matches: (b) => ascii(b, 0, 3) === 'ID3' || (b[0] === 0xff && (b[1] & 0xe0) === 0xe0) },
]

function ascii(bytes: Uint8Array, start: number, end: number): string {
  return String.fromCharCode(...bytes.subarray(start, end))
}

/** Jenis berkas dibaca dari isinya karena tipe kiriman peramban bisa dipalsukan. */
export function detectAudioMime(bytes: Uint8Array): string | null {
  return AUDIO_SIGNATURES.find((signature) => signature.matches(bytes))?.mime ?? null
}

export const accountSchema = z
  .object({
    username: z
      .string()
      .trim()
      .toLowerCase()
      .regex(/^[a-z0-9_]{3,20}$/, 'Isi 3 sampai 20 huruf, angka, atau garis bawah, tanpa spasi.'),
    password: z
      .string()
      .min(8, 'Kata sandi minimal 8 karakter.')
      .max(128, 'Kata sandi maksimal 128 karakter.'),
    repeat: z.string().optional(),
    intent: z.enum(['masuk', 'daftar']),
  })
  .refine(({ intent, password, repeat }) => intent === 'masuk' || password === repeat, {
    path: ['repeat'],
    message: 'Kata sandinya belum sama.',
  })
