import { z } from 'zod'
import { PROVINCES } from '@/lib/books'
import { GENRES, type Chapter } from '@/lib/bookTypes'
import { MAP_BOUNDS, MAP_MODELS, type MapModel } from '@/lib/mapPlaces'
import { CATEGORIES, type QuizQuestion } from '@/lib/types'
import { splitLines } from '@/lib/text'
import { contributionSchema, optionalText, requiredText, toFieldErrors, type FieldErrors } from '@/lib/validation'

export interface FormState {
  errors: FieldErrors
  message: string | null
  isSaved?: boolean
}

export const STATUS_LABELS = { verified: 'Terbit', pending: 'Menunggu', rejected: 'Ditolak' } as const

export const SPEECH_LANGUAGES = {
  'id-ID': 'Indonesia',
  'jv-ID': 'Jawa',
  'su-ID': 'Sunda',
  'min-ID': 'Minangkabau',
  'ms-MY': 'Melayu',
} as const

const keysOf = <Key extends string>(labels: Record<Key, string>) => Object.keys(labels) as [Key, ...Key[]]
const isWebAddress = (value: string) => /^https?:\/\/\S+$/.test(value)
const WEB_ADDRESS_MESSAGE = 'Tulis alamat lengkap yang diawali https://'

export const archiveFormSchema = contributionSchema.extend({
  category: z.enum(CATEGORIES, 'Pilih salah satu kategori.'),
  speechLang: z.enum(keysOf(SPEECH_LANGUAGES), 'Pilih suara pembaca.'),
  script: optionalText(200),
  sourceUrl: optionalText(500).refine((value) => value === null || isWebAddress(value), WEB_ADDRESS_MESSAGE),
  licenseType: requiredText('Lisensi', 3, 80),
  contributorName: optionalText(80),
  curatorNote: optionalText(500),
  verificationStatus: z.enum(keysOf(STATUS_LABELS)),
})
export type ArchiveInput = z.output<typeof archiveFormSchema> & { quiz: QuizQuestion[] }

export const bookFormSchema = z.object({
  title: requiredText('Judul', 3, 100),
  province: z.enum(PROVINCES, 'Pilih provinsi.'),
  genre: z.enum(GENRES, 'Pilih jenis buku.'),
  summary: requiredText('Ringkasan', 10, 300),
  sourceName: requiredText('Sumber', 4, 200),
  sourceUrl: z.string().trim().refine(isWebAddress, WEB_ADDRESS_MESSAGE),
})

export const mapAssetSchema = z.object({
  name: requiredText('Nama', 3, 60),
  description: requiredText('Keterangan', 10, 400),
  model: z.enum(keysOf(MAP_MODELS) as [MapModel, ...MapModel[]], 'Pilih bentuknya.'),
  east: z.coerce.number().min(MAP_BOUNDS.west).max(MAP_BOUNDS.east),
  north: z.coerce.number().min(MAP_BOUNDS.south).max(MAP_BOUNDS.north),
  region: z.union([z.enum(PROVINCES), z.literal('').transform(() => null)], 'Pilih provinsi.'),
  archiveSlug: optionalText(100),
  sourceName: requiredText('Sumber', 4, 200),
  sourceUrl: z.string().trim().refine(isWebAddress, WEB_ADDRESS_MESSAGE),
})

type Fields = Record<string, unknown>
type Parsed<T> = { data: T } | { errors: FieldErrors }
const read = (fields: Fields, name: string) => String(fields[name] ?? '').trim()

/** Nomor urut kelompok kolom yang ada di formulir, misalnya soal1, soal2, dan seterusnya. */
function listGroups(fields: Fields, prefix: string): number[] {
  const pattern = new RegExp(`^${prefix}(\\d+)$`)
  return Object.keys(fields)
    .flatMap((name) => name.match(pattern)?.[1] ?? [])
    .map(Number)
    .sort((a, b) => a - b)
}

/** Soal yang pertanyaannya dikosongkan dianggap dihapus. */
export function parseQuiz(fields: Fields): Parsed<QuizQuestion[]> {
  const errors: FieldErrors = {}
  const data = listGroups(fields, 'soal').flatMap((number) => {
    const question = read(fields, `soal${number}`)
    if (!question) return []
    const options = splitLines(read(fields, `pilihan${number}`))
    const answerIndex = Number(read(fields, `benar${number}`)) - 1
    const explanation = read(fields, `penjelasan${number}`)
    if (question.length > 300) errors[`soal${number}`] = 'Pertanyaan maksimal 300 karakter.'
    if (options.length < 2 || options.length > 5 || new Set(options).size !== options.length) {
      errors[`pilihan${number}`] = 'Tulis 2 sampai 5 pilihan yang berbeda, satu di tiap baris.'
    } else if (!options[answerIndex]) {
      errors[`benar${number}`] = `Isi nomor baris jawaban yang benar, 1 sampai ${options.length}.`
    }
    if (!explanation) errors[`penjelasan${number}`] = 'Tulis penjelasan singkat.'
    return [{ question, options, answerIndex, explanation }]
  })
  return Object.keys(errors).length > 0 ? { errors } : { data }
}

/** Bab yang judul dan isinya dikosongkan dianggap dihapus. */
export function parseChapters(fields: Fields): Parsed<Chapter[]> {
  const errors: FieldErrors = {}
  const data = listGroups(fields, 'babJudul').flatMap((number) => {
    const title = read(fields, `babJudul${number}`)
    const text = read(fields, `babIsi${number}`).replace(/\r\n/g, '\n')
    if (!title && !text) return []
    if (!title || title.length > 100) errors[`babJudul${number}`] = 'Tulis judul bab, maksimal 100 karakter.'
    if (text.length < 20 || text.length > 8000) errors[`babIsi${number}`] = 'Isi bab 20 sampai 8000 karakter.'
    return [{ title, text }]
  })
  if (data.length < 2 && Object.keys(errors).length === 0) errors.babJudul2 = 'Buku perlu minimal dua bab.'
  return Object.keys(errors).length > 0 ? { errors } : { data }
}

/** Menggabungkan pesan dari kolom biasa dan kolom berkelompok, supaya semuanya tampil sekaligus. */
export function parseWithGroup<Schema extends z.ZodType, Group>(
  schema: Schema,
  fields: Fields,
  group: Parsed<Group>,
): Parsed<{ fields: z.output<Schema>; group: Group }> {
  const parsed = schema.safeParse(fields)
  if (parsed.success && 'data' in group) return { data: { fields: parsed.data, group: group.data } }
  return {
    errors: { ...(parsed.success ? {} : toFieldErrors(parsed.error)), ...('errors' in group ? group.errors : {}) },
  }
}
