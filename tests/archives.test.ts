import { createClient, type Client } from '@libsql/client'
import { beforeEach, describe, expect, test } from 'vitest'
import { SEED_ARCHIVES } from '@/data/seed'
import {
  createContribution,
  findArchiveById,
  findRecording,
  findVerifiedArchive,
  listArchives,
  reviewContribution,
} from '@/lib/archives'
import { prepareDatabase } from '@/lib/db'
import type { ContributionInput, ReviewInput } from '@/lib/validation'

const contribution: ContributionInput = {
  title: 'Nadran di pesisir Indramayu',
  category: 'Tradisi',
  region: 'Jawa Barat',
  language: 'Jawa Dermayu',
  summary: 'Syukuran nelayan sebelum kembali melaut.',
  contentLocal: '',
  contentId: 'Nelayan menggelar syukuran di laut.',
  sourceName: 'Wawancara warga',
  recordedYear: 2026,
  licenseType: 'CC BY 4.0',
  contributorName: 'Warga Uji',
}

const review = (id: string, decision: ReviewInput['decision']): ReviewInput => ({
  id,
  decision,
  title: 'Nadran, syukuran nelayan',
  summary: contribution.summary,
  contentLocal: '',
  contentId: contribution.contentId,
  sourceName: contribution.sourceName,
  curatorNote: 'Judul dirapikan.',
})

describe('arsip', () => {
  let db: Client

  beforeEach(async () => {
    db = await prepareDatabase(createClient({ url: 'file::memory:' }))
  })

  test('mengisi koleksi awal sekali saja', async () => {
    await prepareDatabase(db)
    expect(await listArchives(db, 'verified')).toHaveLength(SEED_ARCHIVES.length)
  })

  test('arsip awal yang lama ikut mendapat tautan sumber', async () => {
    await db.execute("UPDATE archives SET source_name = 'Tradisi lisan', source_url = NULL WHERE slug = 'ngarot-lelea'")
    await prepareDatabase(db)
    const seed = SEED_ARCHIVES.find(({ slug }) => slug === 'ngarot-lelea')!
    expect(await findVerifiedArchive(db, seed.slug)).toMatchObject({
      sourceName: seed.sourceName,
      sourceUrl: seed.sourceUrl,
    })
  })

  test('kontribusi baru tidak tampil di katalog sebelum disetujui', async () => {
    const id = await createContribution(db, contribution, null)
    const saved = await findArchiveById(db, id)

    expect(saved?.verificationStatus).toBe('pending')
    expect(await findVerifiedArchive(db, saved!.slug)).toBeNull()
  })

  test('persetujuan kurator menerbitkan entri beserta suntingannya', async () => {
    const id = await createContribution(db, contribution, null)
    const { slug } = (await findArchiveById(db, id))!

    expect(await reviewContribution(db, review(id, 'approve'))).toBe(true)
    expect((await findVerifiedArchive(db, slug))?.title).toBe('Nadran, syukuran nelayan')
  })

  test('revisi tetap di antrean, penolakan keluar dari antrean', async () => {
    const id = await createContribution(db, contribution, null)

    await reviewContribution(db, review(id, 'revise'))
    expect(await listArchives(db, 'pending')).toHaveLength(1)

    await reviewContribution(db, review(id, 'reject'))
    expect(await listArchives(db, 'pending')).toHaveLength(0)
  })

  test('entri yang sudah diputuskan tidak bisa diputuskan ulang', async () => {
    const id = await createContribution(db, contribution, null)
    await reviewContribution(db, review(id, 'reject'))

    expect(await reviewContribution(db, review(id, 'approve'))).toBe(false)
  })

  test('rekaman tersimpan utuh', async () => {
    const data = new Uint8Array([1, 2, 3, 250])
    const id = await createContribution(db, contribution, { mime: 'audio/webm', data })

    expect(await findRecording(db, id)).toEqual({ mime: 'audio/webm', data })
  })
})

test('setiap kuis punya 3 sampai 5 soal dengan jawaban yang sah', () => {
  for (const { slug, quiz } of SEED_ARCHIVES) {
    expect(quiz.length, slug).toBeGreaterThanOrEqual(3)
    expect(quiz.length, slug).toBeLessThanOrEqual(5)
    for (const { options, answerIndex } of quiz) expect(options[answerIndex], slug).toBeDefined()
  }
})
