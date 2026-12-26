import { createClient, type Client } from '@libsql/client'
import { Vector3 } from 'three'
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest'
import { BOOKS } from '@/data/books'
import { SEED_ARCHIVES } from '@/data/seed'
import { createTranslate, listPlaceholders, TEXT_ENTRIES, TEXT_PAGES } from '@/data/siteText'
import { STATIONS } from '@/immersive/stations'
import { setAssetCourts, shoreDistance, toDirection } from '@/immersive/world/terrain'
import { findArchiveById, findRecording, findVerifiedArchive } from '@/lib/archives'
import { findBook, hasNarration, listBooks, PROVINCES, removeBook, saveBook } from '@/lib/books'
import { removeArchive, replaceRecording, saveArchive } from '@/lib/curation'
import { archiveFormSchema, bookFormSchema, mapAssetSchema, parseChapters, parseQuiz } from '@/lib/curatorForms'
import { addCurator, findCurator, listCurators, removeCurator, signInCurator } from '@/lib/curators'
import { prepareDatabase } from '@/lib/db'
import { detectImageMime, findImage, imageUrl, listImageVersions, saveImage } from '@/lib/images'
import { borrowBook, listLoans } from '@/lib/loans'
import { REPLACED_DESCRIPTIONS, REPLACED_SOURCES } from '@/data/mapAssets'
import { listMapAssets, removeMapAsset, saveMapAsset } from '@/lib/mapAssets'
import { distanceBetween, findPlaceProblem, suggestPlace, type MapAssetInput } from '@/lib/mapPlaces'
import { registerReader } from '@/lib/readers'
import { readSiteContent, saveTexts, saveTheme, toCssVariables } from '@/lib/siteContent'
import { findUnreadable } from '@/lib/siteTheme'

const PNG = new Uint8Array([0x89, 0x50, 0x4e, 0x47, 1, 2, 3])
let db: Client

beforeEach(async () => {
  db = await prepareDatabase(createClient({ url: ':memory:' }))
})

describe('akun kurator', () => {
  beforeEach(() => {
    vi.stubEnv('CURATOR_USERNAME', 'intan')
    vi.stubEnv('CURATOR_PASSCODE', 'sandi-uji-utama')
  })
  afterEach(() => vi.unstubAllEnvs())

  test('akun utama dan akun tambahan masuk dengan nama dan sandinya sendiri', async () => {
    expect(await addCurator(db, 'fitrah', 'sandi-uji-dua')).toBe(true)
    expect(await signInCurator(db, 'intan', 'sandi-uji-utama')).toHaveProperty('username', 'intan')
    expect(await signInCurator(db, 'fitrah', 'sandi-uji-dua')).toHaveProperty('username', 'fitrah')
    expect(await signInCurator(db, 'fitrah', 'sandi-uji-utama')).toEqual({ failure: 'wrong' })
    expect(await signInCurator(db, 'orang-lain', 'sandi-uji-utama')).toEqual({ failure: 'wrong' })
  })

  test('nama yang sudah dipakai ditolak, termasuk nama akun utama', async () => {
    await addCurator(db, 'fitrah', 'sandi-uji-dua')
    expect(await addCurator(db, 'fitrah', 'sandi-uji-tiga')).toBe(false)
    expect(await addCurator(db, 'intan', 'sandi-uji-tiga')).toBe(false)
  })

  test('kurator yang dihapus kehilangan akses', async () => {
    await addCurator(db, 'fitrah', 'sandi-uji-dua')
    const { id } = (await listCurators(db)).find(({ username }) => username === 'fitrah')!
    await removeCurator(db, id)
    expect(await findCurator(db, id)).toBeNull()
    expect(await findCurator(db, 'utama')).toHaveProperty('username', 'intan')
  })

  test('terkunci setelah lima kali salah', async () => {
    for (let attempt = 0; attempt < 5; attempt += 1) await signInCurator(db, 'intan', 'salah')
    expect(await signInCurator(db, 'intan', 'sandi-uji-utama')).toEqual({ failure: 'locked' })
  })
})

describe('kelola arsip', () => {
  const toForm = (archive: object) =>
    Object.fromEntries(Object.entries(archive).map(([key, value]) => [key, value === null ? '' : String(value)]))
  const statusFields = { verificationStatus: 'verified', contributorName: '', curatorNote: '' }

  test('semua arsip dan buku bawaan bisa disimpan ulang tanpa ditolak formulir', () => {
    for (const seed of SEED_ARCHIVES) {
      expect(archiveFormSchema.safeParse({ ...toForm(seed), ...statusFields }).error?.issues, seed.slug).toBeUndefined()
    }
    for (const { source, chapters, ...book } of BOOKS) {
      const fields = { ...book, sourceName: source.name, sourceUrl: source.url }
      expect(bookFormSchema.safeParse(fields).error?.issues, book.slug).toBeUndefined()
      const form = Object.fromEntries(
        chapters.flatMap(({ title, text }, index) => [
          [`babJudul${index + 1}`, title],
          [`babIsi${index + 1}`, text],
        ]),
      )
      expect(parseChapters(form)).toEqual({ data: chapters })
    }
  })

  const input = {
    ...archiveFormSchema.parse({ ...toForm(SEED_ARCHIVES[0]), ...statusFields, title: 'Judul suntingan' }),
    quiz: [],
  }

  test('arsip bisa ditambah, diubah, lalu dihapus bersama rekamannya', async () => {
    const id = await saveArchive(db, null, input)
    const { slug } = (await findArchiveById(db, id))!
    await saveArchive(db, id, { ...input, title: 'Judul kedua' })
    expect(await findVerifiedArchive(db, slug)).toHaveProperty('title', 'Judul kedua')

    await replaceRecording(db, id, { mime: 'audio/mpeg', data: new Uint8Array([1]) })
    expect(await findRecording(db, id)).not.toBeNull()
    await removeArchive(db, id)
    expect(await findArchiveById(db, id)).toBeNull()
    expect(await findRecording(db, id)).toBeNull()
  })

  test('suntingan dan penghapusan arsip bawaan bertahan saat server menyala lagi', async () => {
    const [edited, removed] = SEED_ARCHIVES.map(({ slug }) => `seed-${slug}`)
    await saveArchive(db, edited, { ...input, sourceUrl: null })
    await removeArchive(db, removed)
    await prepareDatabase(db)
    expect(await findArchiveById(db, edited)).toMatchObject({ title: 'Judul suntingan', sourceUrl: null })
    expect(await findArchiveById(db, removed)).toBeNull()
  })

  test('tautan sumber selain alamat web ditolak', () => {
    const form = { ...toForm(SEED_ARCHIVES[0]), ...statusFields, sourceUrl: 'javascript:alert(1)' }
    expect(archiveFormSchema.safeParse(form).success).toBe(false)
  })

  test('kuis dibaca per soal, yang kosong dilewati, yang salah ditandai', () => {
    const good = { soal1: 'Apa?', pilihan1: 'A\nB', benar1: '2', penjelasan1: 'Karena B.', soal2: '', pilihan2: '' }
    expect(parseQuiz(good)).toEqual({
      data: [{ question: 'Apa?', options: ['A', 'B'], answerIndex: 1, explanation: 'Karena B.' }],
    })
    expect(parseQuiz({ ...good, benar1: '3' })).toHaveProperty('errors.benar1')
    expect(parseQuiz({ ...good, pilihan1: 'A' })).toHaveProperty('errors.pilihan1')
  })
})

describe('kelola buku', () => {
  const { slug, ...original } = BOOKS.find(({ province }) => province === 'Bali')!

  test('buku bisa disunting, ditambah, dan dihapus', async () => {
    await saveBook(db, slug, { ...original, title: 'Judul baru' })
    expect(await findBook(db, slug)).toHaveProperty('title', 'Judul baru')
    expect(hasNarration((await findBook(db, slug))!)).toBe(true)

    const added = await saveBook(db, null, { ...original, title: BOOKS[0].title })
    expect(added).toEqual({ slug: `${BOOKS[0].slug}-2` })
    expect(await listBooks(db)).toHaveLength(BOOKS.length + 1)

    const reader = (await registerReader(db, 'warga', 'sandi-uji-warga'))!
    await borrowBook(db, reader.id, slug)
    await removeBook(db, slug)
    expect(await findBook(db, slug)).toBeNull()
    expect(await listLoans(db, reader.id)).toEqual([])
    expect(await saveBook(db, slug, original)).toEqual({ error: 'missing' })
  })

  test('rak yang penuh menolak buku baru', async () => {
    for (let index = 0; index < 10; index += 1) await saveBook(db, null, original)
    expect(await saveBook(db, null, original)).toEqual({ error: 'full' })
  })
})

describe('tampilan', () => {
  test('setiap tulisan punya halaman di panel dan kunci yang unik', () => {
    const pages = new Set<string>(TEXT_PAGES.map(({ id }) => id))
    for (const { key } of TEXT_ENTRIES) expect(pages).toContain(key.split('.')[0])
    expect(new Set(TEXT_ENTRIES.map(({ key }) => key)).size).toBe(TEXT_ENTRIES.length)
  })

  test('tulisan pengganti dipakai, yang dikosongkan kembali ke bawaan', async () => {
    await saveTexts(db, { 'beranda.judul': 'Halo budaya', 'kuis.mulai': 'Ayo, {jumlah} soal' })
    let t = createTranslate((await readSiteContent(db)).texts)
    expect(t('beranda.judul')).toBe('Halo budaya')
    expect(t('kuis.mulai', { jumlah: 3 })).toBe('Ayo, 3 soal')

    await saveTexts(db, { 'beranda.judul': '' })
    t = createTranslate((await readSiteContent(db)).texts)
    expect(t('beranda.judul')).toBe('Tarik satu bilah, baca satu warisan')
    expect(listPlaceholders('{tampil} dari {semua}')).toEqual(['{tampil}', '{semua}'])
  })

  test('warna dan motif pengganti menjadi variabel CSS', async () => {
    await saveTheme(db, { nila: '#123456', naskah: '#ebcf86' })
    await saveImage(db, 'situs/motif-naskah', { mime: 'image/png', data: PNG })
    const content = await readSiteContent(db)
    expect(content.theme).toEqual({ nila: '#123456' })
    expect(toCssVariables(content)).toEqual({
      '--nila': '#123456',
      '--motif-naskah': `url('${imageUrl(content.images, 'situs/motif-naskah')}')`,
    })
  })

  test('warna yang membuat tulisan sulit dibaca ditolak', () => {
    expect(findUnreadable({})).toEqual([])
    expect(findUnreadable({ nila: '#ffee88' })).toEqual(['nila'])
    expect(findUnreadable({ naskah: '#22223a' })).toEqual(['naskah'])
  })

  test('jenis gambar dibaca dari isinya, dan alamatnya berganti setiap diganti', async () => {
    expect(detectImageMime(PNG)).toBe('image/png')
    expect(detectImageMime(new TextEncoder().encode('<svg onload="alert(1)">'))).toBeNull()

    await saveImage(db, 'arsip/satu', { mime: 'image/png', data: PNG })
    const before = await listImageVersions(db)
    await saveImage(db, 'arsip/satu', { mime: 'image/png', data: PNG })
    expect(imageUrl(await listImageVersions(db), 'arsip/satu')).not.toBe(imageUrl(before, 'arsip/satu'))
    expect((await findImage(db, 'arsip/satu'))?.data).toEqual(PNG)
  })
})

describe('aset di peta', () => {
  const asset: MapAssetInput = {
    name: 'Rumah Betang',
    description: 'Rumah panjang orang Dayak.',
    model: 'rumah-betang',
    east: -0.5,
    north: 0.35,
    region: 'Kalimantan Tengah',
    archiveSlug: null,
    sourceName: 'Wikipedia, Rumah Betang',
    sourceUrl: 'https://id.wikipedia.org/wiki/Rumah_betang',
  }

  test('aset disimpan, dipindah, lalu dihapus beserta fotonya', async () => {
    const id = await saveMapAsset(db, null, asset)
    await saveMapAsset(db, id, { ...asset, east: -0.4 })
    await saveImage(db, `peta/${id}`, { mime: 'image/png', data: PNG })
    expect((await listMapAssets(db)).find((saved) => saved.id === id)).toEqual({ id, ...asset, east: -0.4 })
    await removeMapAsset(db, id)
    expect((await listMapAssets(db)).some((saved) => saved.id === id)).toBe(false)
    expect(await findImage(db, `peta/${id}`)).toBeNull()
  })

  test('pameran dan aset awal mewakili 38 provinsi tanpa bertumpuk', async () => {
    const seeded = await listMapAssets(db)
    const stationRegions = SEED_ARCHIVES.filter(({ slug }) => STATIONS.some((station) => station.slug === slug)).map(({ region }) => region)
    expect(new Set([...stationRegions, ...seeded.map(({ region }) => region)])).toEqual(new Set(PROVINCES))
    for (const { id, east, north, archiveSlug, sourceUrl } of seeded) {
      expect(sourceUrl).toMatch(/^https:\/\//)
      expect(findPlaceProblem([east, north], seeded.filter((other) => other.id !== id))).toBeNull()
      expect(SEED_ARCHIVES.some(({ slug }) => slug === archiveSlug)).toBe(true)
    }
    expect(findPlaceProblem(suggestPlace(seeded), seeded)).toBeNull()
  })

  test('aset awal yang dihapus tidak muncul lagi', async () => {
    await removeMapAsset(db, 'peta-riau')
    await prepareDatabase(db)
    expect((await listMapAssets(db)).some(({ id }) => id === 'peta-riau')).toBe(false)
  })

  test('basis data lama ditambahi kolom provinsi', async () => {
    await db.execute('ALTER TABLE map_assets DROP COLUMN region')
    await prepareDatabase(db)
    expect((await listMapAssets(db))[0]).toHaveProperty('region')
  })

  test('keterangan bawaan lama diperbarui, tulisan kurator dibiarkan', async () => {
    const setDescription = (id: string, text: string) =>
      db.execute({ sql: 'UPDATE map_assets SET description = ?, source_name = NULL, source_url = NULL WHERE id = ?', args: [text, id] })
    await setDescription('peta-maluku', REPLACED_DESCRIPTIONS.maluku)
    await setDescription('peta-aceh', 'Tulisan kurator sendiri.')
    await db.execute({ sql: "UPDATE map_assets SET source_url = ? WHERE id = 'peta-bengkulu'", args: [REPLACED_SOURCES.bengkulu] })
    await prepareDatabase(db)
    const saved = new Map((await listMapAssets(db)).map((entry) => [entry.id, entry]))
    expect(saved.get('peta-maluku')).toMatchObject({ sourceName: 'Wikipedia, Baileo' })
    expect(saved.get('peta-maluku')?.description).toContain('roh leluhur')
    expect(saved.get('peta-bengkulu')?.sourceUrl).toContain('unida.gontor')
    expect(saved.get('peta-aceh')).toMatchObject({ description: 'Tulisan kurator sendiri.', sourceUrl: null })
  })

  test('letak yang bertumpuk atau di luar peta ditolak', () => {
    expect(findPlaceProblem([-0.5, 0.35], [])).toBeNull()
    expect(findPlaceProblem([-1.4, -0.6], [])).toContain('Angklung')
    expect(findPlaceProblem([-0.45, 0.35], [{ id: 'a', ...asset }])).toContain('Rumah Betang')
    expect(mapAssetSchema.safeParse({ ...asset, archiveSlug: '', east: 9 }).success).toBe(false)
  })

  test('jarak di peta datar sama dengan jarak di planet', () => {
    const angle = toDirection([-0.5, 0.35]).angleTo(toDirection([0.7, -0.8]))
    expect(distanceBetween([-0.5, 0.35], [0.7, -0.8])).toBeCloseTo(angle * 20)
  })

  test('aset di laut mendapat daratan sendiri', () => {
    const direction = toDirection([-0.6, -0.15])
    expect(shoreDistance(direction)).toBeLessThan(0)
    setAssetCourts([direction])
    expect(shoreDistance(direction)).toBeGreaterThan(0.05)
    expect(shoreDistance(new Vector3(0, -1, 0))).toBeLessThan(0)
    setAssetCourts([])
    expect(shoreDistance(direction)).toBeLessThan(0)
  })
})
