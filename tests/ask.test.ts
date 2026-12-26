import { createClient } from '@libsql/client'
import { afterEach, expect, test, vi } from 'vitest'
import { BOOKS } from '@/data/books'
import { SEED_ARCHIVES } from '@/data/seed'
import { listArchives } from '@/lib/archives'
import { answerFromSearch, askModel, askSchema, buildMessages, takeAskQuota, toReply, VISITOR_LIMIT } from '@/lib/ask'
import { ABOUT, searchPassages, toPassages } from '@/lib/askSearch'
import { prepareDatabase } from '@/lib/db'

const db = await prepareDatabase(createClient({ url: ':memory:' }))
const passages = toPassages(await listArchives(db, 'verified'), BOOKS)
const input = (question: string) => askSchema.parse({ question, useAi: true })

afterEach(() => vi.unstubAllGlobals())

test.each([
  ['Apa itu Dalihan Na Tolu?', '/arsip/dalihan-na-tolu'],
  ['ceritakan legendanya danau toba dong', '/buku/asal-mula-danau-toba'],
  ['kapan krakatau meletus', '/buku/krakatau-1883'],
  ['arti salam dayak kanayatn', '/arsip/salam-dayak-kanayatn'],
  ['siapa malahayati?', '/buku/laksamana-malahayati'],
  ['gimana cara pinjam buku', '/perpustakaan'],
  ['cara mengirim rekaman suara', '/kontribusi'],
  ['Sistem ini untuk apa?', '/'],
  ['siapa kamu?', '/'],
  ['halo', '/'],
  ['website ini gunanya apa sih', '/'],
  ['apa itu noken', '/arsip/noken-papua'],
  ['tradisi pertanian di Bali', '/arsip/subak-tri-hita-karana'],
])('"%s" menemukan halaman yang tepat', (question, href) => {
  expect(searchPassages(passages, question)[0].href).toBe(href)
})

test('setiap judul arsip dan buku menemukan halamannya sendiri', () => {
  const pages = [
    ...SEED_ARCHIVES.map(({ title, slug }) => [title, `/arsip/${slug}`]),
    ...BOOKS.map(({ title, slug }) => [title, `/buku/${slug}`]),
  ]
  const missed = pages.filter(([title, href]) => !searchPassages(passages, title).some((found) => found.href === href))
  expect(missed).toEqual([])
})

test('halaman yang sedang dibuka ikut menjadi catatan, topik asing tidak menemukan apa pun', () => {
  const found = searchPassages(passages, 'ini artinya apa?', { currentPath: '/arsip/ngarot-lelea' })
  expect(found.map(({ href }) => href)).toEqual(['/arsip/ngarot-lelea'])
  expect(searchPassages(passages, 'javascript framework', { currentPath: '/' })).toEqual([])
})

test('bab lanjutan buku tidak pernah dikirim ke model', () => {
  const sent = JSON.stringify(buildMessages(input('semua'), passages))
  for (const { chapters } of BOOKS) expect(sent).not.toContain(JSON.stringify(chapters[1].text).slice(1, 60))
})

test('nomor catatan menjadi tautan koleksi, nomor karangan diabaikan', () => {
  const [first, second] = passages
  expect(toReply('**Subak** mengatur air [2]. Indah [2, 9].', [first, second])).toEqual({
    answer: 'Subak mengatur air. Indah.',
    sources: [{ title: second.title, href: second.href }],
  })
})

test('tanpa AI, jawabannya ringkasan koleksi atau panduan', () => {
  const answer = (question: string) => answerFromSearch(searchPassages(passages, question)).answer
  expect(answer('Sistem ini untuk apa?')).toBe(ABOUT.text)
  expect(answer('apa itu noken')).toContain(SEED_ARCHIVES.find(({ slug }) => slug === 'noken-papua')!.summary)
})

test('jawaban Gemini yang gagal atau kosong dianggap galat', async () => {
  const config = { key: 'uji', model: 'uji' }
  const respond = (body: unknown, status = 200) =>
    vi.stubGlobal('fetch', vi.fn(async () => Response.json(body, { status })))

  respond({ choices: [{ message: { content: 'Halo.' } }] })
  expect((await askModel(config, input('halo'), [])).answer).toBe('Halo.')
  respond({ error: 'kuota' }, 429)
  await expect(askModel(config, input('halo'), [])).rejects.toThrow('429')
  respond({ choices: [{ message: { content: '' } }] })
  await expect(askModel(config, input('halo'), [])).rejects.toThrow()
})

test('kuota dihitung per pengunjung, pulih setelah jendelanya lewat, dan tidak menyimpan IP', async () => {
  const take = (address: string, now: number) => takeAskQuota(db, address, 'rahasia', now)
  for (let use = 0; use < VISITOR_LIMIT; use++) expect(await take('10.0.0.1', 1000)).toBe(true)
  expect(await take('10.0.0.1', 1000)).toBe(false)
  expect(await take('10.0.0.2', 1000)).toBe(true)
  const { rows } = await db.execute('SELECT id FROM ask_usage')
  expect(rows.map(({ id }) => id)).not.toContain('10.0.0.1')
  expect(await take('10.0.0.1', 1000 + 11 * 60_000)).toBe(true)
})
