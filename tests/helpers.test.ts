import { expect, test } from 'vitest'
import { filterArchives, parseFilter, serializeFilter } from '@/lib/catalog'
import { readToken, signToken } from '@/lib/session'
import { findUrl, pairLines, slugify } from '@/lib/text'
import type { ArchiveSummary } from '@/lib/types'
import { contributionSchema, detectAudioMime, toFieldErrors } from '@/lib/validation'

const archive = (overrides: Partial<ArchiveSummary>): ArchiveSummary => ({
  slug: 'a',
  title: 'Batik tulis',
  category: 'Kriya',
  region: 'DI Yogyakarta',
  language: 'Jawa',
  summary: 'Malam menahan warna.',
  openingLine: 'Nyorèk',
  hasQuiz: true,
  hasRecording: false,
  ...overrides,
})

const archives = [
  archive({}),
  archive({ slug: 'b', title: 'Pantun', category: 'Bahasa & Audio', region: 'Kepulauan Riau', openingLine: '' }),
]
const emptyFilter = parseFilter(new URLSearchParams())

test('pencarian mengabaikan huruf besar dan tanda diakritik', () => {
  expect(filterArchives(archives, { ...emptyFilter, query: 'NYOREK jawa' }, [])).toHaveLength(1)
})

test('filter kategori, daerah, dan simpanan bisa digabung', () => {
  const filter = { ...emptyFilter, category: 'Kriya', region: 'DI Yogyakarta', savedOnly: true } as const
  expect(filterArchives(archives, filter, ['a']).map((item) => item.slug)).toEqual(['a'])
  expect(filterArchives(archives, filter, ['b'])).toEqual([])
})

test('tautan di kolom sumber dikenali tanpa tanda baca penutup', () => {
  expect(findUrl('Buku desa (https://contoh.id/nadran?hal=2).')).toBe('https://contoh.id/nadran?hal=2')
  expect(findUrl('Ibu Sari, javascript:alert(1)')).toBeNull()
})

test('filter bertahan melalui alamat URL', () => {
  const filter = { query: 'air', category: 'Bahasa & Audio', region: 'Bali', savedOnly: true } as const
  expect(parseFilter(new URLSearchParams(serializeFilter(filter)))).toEqual(filter)
})

test('kategori tidak dikenal di URL diabaikan', () => {
  expect(parseFilter(new URLSearchParams('kategori=Palsu')).category).toBeNull()
})

test('baris hanya dipasangkan bila jumlahnya sama', () => {
  expect(pairLines('a\nb', 'x\ny')).toHaveLength(2)
  expect(pairLines('a\nb', 'x')).toBeNull()
  expect(pairLines('', 'x')).toBeNull()
})

test('slug tetap terbentuk untuk judul beraksara daerah', () => {
  expect(slugify('Léléa & Ngarot!')).toBe('lelea-ngarot')
  expect(slugify('ꦲꦤꦕꦫꦏ')).toBe('arsip')
})

test('sesi kurator ditolak bila kedaluwarsa atau diubah', () => {
  const secret = 's'.repeat(32)
  const token = signToken('kurator', 'utama', 2000, secret)

  expect(readToken('kurator', token, secret, 1000)).toBe('utama')
  expect(readToken('kurator', token, secret, 3000)).toBeNull()
  expect(readToken('kurator', token.replace('2000', '9000'), secret, 1000)).toBeNull()
})

test('jenis audio dibaca dari isi berkas', () => {
  expect(detectAudioMime(new Uint8Array([0x1a, 0x45, 0xdf, 0xa3]))).toBe('audio/webm')
  expect(detectAudioMime(new TextEncoder().encode('<script>'))).toBeNull()
})

test('formulir kosong menghasilkan pesan per kolom', () => {
  const blank = Object.fromEntries(Object.keys(contributionSchema.shape).map((key) => [key, '']))
  const result = contributionSchema.safeParse(blank)

  expect(result.success).toBe(false)
  expect(Object.keys(toFieldErrors(result.error!))).toEqual(
    expect.arrayContaining(['title', 'category', 'contentId', 'licenseType', 'contributorName']),
  )
})
