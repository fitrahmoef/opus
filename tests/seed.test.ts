import { existsSync } from 'node:fs'
import { expect, test } from 'vitest'
import { BOOKS } from '@/data/books'
import { SEED_ARCHIVES } from '@/data/seed'
import { bookNarration, findNarration } from '@/lib/narration'
import { pairLines } from '@/lib/text'

test('koleksi awal mencakup provinsi yang sama dengan rak buku', () => {
  const regions = new Set(SEED_ARCHIVES.map(({ region }) => region))
  expect([...regions].sort()).toEqual(BOOKS.map(({ province }) => province).sort())
})

test('slug tidak ganda dan setiap teks daerah berpasangan dengan terjemahannya', () => {
  expect(new Set(SEED_ARCHIVES.map(({ slug }) => slug)).size).toBe(SEED_ARCHIVES.length)
  for (const { slug, contentLocal, contentId } of SEED_ARCHIVES) {
    if (contentLocal) expect(pairLines(contentLocal, contentId), slug).not.toBeNull()
  }
})

test('setiap arsip dan buku menautkan sumbernya', () => {
  const urls = [...SEED_ARCHIVES.map(({ sourceUrl }) => sourceUrl), ...BOOKS.map(({ source }) => source.url)]
  expect(urls.filter((url) => !url?.startsWith('https://'))).toEqual([])
})

test('semua baris koleksi awal dan bab pertama buku punya berkas suara', () => {
  const files = SEED_ARCHIVES.flatMap((archive) => {
    const narration = findNarration(archive)
    return narration ? [...narration.local, ...narration.indonesian] : [`tanpa suara: ${archive.slug}`]
  })
  const bookFiles = BOOKS.map(({ slug }) => bookNarration(slug))
  expect([...files, ...bookFiles].filter((file) => !existsSync(`public${file}`))).toEqual([])
})

test('teks yang sudah disunting tidak memakai suara lama', () => {
  expect(findNarration({ ...SEED_ARCHIVES[0], contentId: 'Teks baru' })).toBeNull()
})
