import { createClient, type Client } from '@libsql/client'
import { PDFDocument } from 'pdf-lib'
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest'
import { BOOKS, SHELVES } from '@/data/books'
import { createBookPdf } from '@/lib/bookPdf'
import { prepareDatabase, resolveDatabase } from '@/lib/db'
import { countDaysLeft, suggestBooks } from '@/lib/desk'
import { getSignInOrigin, readIdToken } from '@/lib/google'
import { borrowBook, listLoans, LOAN_DAYS, MAX_LOANS, returnBook } from '@/lib/loans'
import { findOrCreateGoogleReader, registerReader, signInReader } from '@/lib/readers'
import { readReaderToken, signReaderToken } from '@/lib/readerSession'
import { toReturnPath } from '@/lib/returnPath'
import { isSessionValid } from '@/lib/session'
import { accountSchema } from '@/lib/validation'

const DAY_MS = 24 * 60 * 60 * 1000
const PASSWORD = 'sandi-uji-pembaca'
let db: Client

beforeEach(async () => {
  db = await prepareDatabase(createClient({ url: ':memory:' }))
})

describe('isi rak', () => {
  test('memuat satu buku untuk tiap provinsi', () => {
    expect(BOOKS).toHaveLength(38)
    expect(new Set(BOOKS.map(({ province }) => province)).size).toBe(38)
    expect(new Set(BOOKS.map(({ slug }) => slug)).size).toBe(38)
  })

  test('muat di sepuluh tempat sampul yang tersedia per rak', () => {
    for (const { books } of SHELVES) expect(books.length).toBeLessThanOrEqual(10)
  })

  test('setiap buku punya bab yang terisi', () => {
    for (const { slug, chapters } of BOOKS) {
      expect(chapters.length, slug).toBeGreaterThanOrEqual(3)
      for (const { title, text } of chapters) expect(title && text.length > 100, slug).toBe(true)
    }
  })

  test('setiap buku bisa dijadikan PDF', async () => {
    for (const book of BOOKS) {
      const pdf = await PDFDocument.load(await createBookPdf(book, 'Pembaca Uji 読者', Date.now()))
      expect(pdf.getPageCount(), book.slug).toBeGreaterThan(1)
    }
  })
})

describe('akun pembaca', () => {
  test('mendaftar lalu masuk dengan sandi yang benar', async () => {
    const reader = await registerReader(db, 'warga', PASSWORD)
    expect(await signInReader(db, 'warga', PASSWORD)).toEqual({ reader })
    expect(await signInReader(db, 'warga', 'salah-semua')).toEqual({ failure: 'wrong' })
    expect(await signInReader(db, 'tidak-ada', PASSWORD)).toEqual({ failure: 'wrong' })
  })

  test('menolak nama yang sudah dipakai dan tidak menyimpan sandi asli', async () => {
    await registerReader(db, 'warga', PASSWORD)
    expect(await registerReader(db, 'warga', 'sandi-lain-lagi')).toBeNull()
    const { rows } = await db.execute('SELECT * FROM readers')
    expect(JSON.stringify(rows)).not.toContain(PASSWORD)
  })

  test('mengunci sementara setelah lima kali salah', { timeout: 20_000 }, async () => {
    const now = Date.now()
    await registerReader(db, 'warga', PASSWORD)
    for (let attempt = 0; attempt < 5; attempt += 1) await signInReader(db, 'warga', 'salah-semua', now)
    expect(await signInReader(db, 'warga', PASSWORD, now)).toEqual({ failure: 'locked' })
    expect(await signInReader(db, 'warga', PASSWORD, now + 16 * 60_000)).toHaveProperty('reader')
  })

  test('akun Google yang sama tetap satu pembaca', async () => {
    const first = await findOrCreateGoogleReader(db, 'g-1', 'Warga')
    expect(await findOrCreateGoogleReader(db, 'g-1', 'Warga')).toEqual(first)
    expect((await findOrCreateGoogleReader(db, 'g-2', 'Warga')).id).not.toBe(first.id)
  })

  test('token sesi menolak yang diubah, kedaluwarsa, dan tidak berlaku untuk kurator', () => {
    const token = signReaderToken('abc', 2000, 'rahasia')
    expect(readReaderToken(token, 'rahasia', 1000)).toBe('abc')
    expect(readReaderToken(token, 'rahasia', 2000)).toBeNull()
    expect(readReaderToken(token.replace('abc', 'abd'), 'rahasia', 1000)).toBeNull()
    expect(isSessionValid(token, 'rahasia', 1000)).toBe(false)
  })
})

test('daftar meminta kata sandi yang sama dua kali, masuk tidak', () => {
  const input = { username: 'warga', password: 'rahasia-1' }
  expect(accountSchema.safeParse({ ...input, intent: 'masuk' }).success).toBe(true)
  expect(accountSchema.safeParse({ ...input, intent: 'daftar' }).success).toBe(false)
  expect(accountSchema.safeParse({ ...input, repeat: 'rahasia-2', intent: 'daftar' }).success).toBe(false)
  expect(accountSchema.safeParse({ ...input, repeat: 'rahasia-1', intent: 'daftar' }).success).toBe(true)
})

test('masuk Google di Vercel selalu lewat domain utama', () => {
  expect(getSignInOrigin('http://localhost:3000')).toBe('http://localhost:3000')
  vi.stubEnv('VERCEL_ENV', 'production')
  vi.stubEnv('VERCEL_PROJECT_PRODUCTION_URL', 'opus.example')
  expect(getSignInOrigin('https://opus-abc.example')).toBe('https://opus.example')
  vi.unstubAllEnvs()
})

test('sisa hari dibulatkan ke atas dan tidak pernah minus', () => {
  const day = 24 * 60 * 60 * 1000
  expect(countDaysLeft(7 * day, 0)).toBe(7)
  expect(countDaysLeft(day + 1, 0)).toBe(2)
  expect(countDaysLeft(0, day)).toBe(0)
})

test('saran bacaan mendahulukan rak yang belum dipinjam', () => {
  const loaned = SHELVES.slice(0, 2).map(({ books }) => books[0].slug)
  const loanedShelves = SHELVES.slice(0, 2).flatMap(({ books }) => books.map(({ slug }) => slug))
  const slugs = suggestBooks(loaned, 4, 0).map(({ slug }) => slug)
  expect(new Set(slugs).size).toBe(4)
  expect(slugs.some((slug) => loanedShelves.includes(slug))).toBe(false)
  expect(suggestBooks(loaned, 6, 0).some(({ slug }) => loaned.includes(slug))).toBe(false)
})

describe('token Google', () => {
  const claims = { iss: 'https://accounts.google.com', aud: 'opus', sub: '42', exp: 2000, nonce: 'n', name: 'Warga' }
  const encode = (value: object) => `x.${Buffer.from(JSON.stringify(value)).toString('base64url')}.y`
  const read = (change: object) => readIdToken(encode({ ...claims, ...change }), 'opus', 'n', 1_000_000)

  test('menerima klaim yang cocok', () => {
    expect(read({})).toEqual({ googleId: '42', name: 'Warga' })
  })

  test.each([{ iss: 'https://lain.test' }, { aud: 'lain' }, { nonce: 'lain' }, { exp: 900 }, { sub: '' }])(
    'menolak %j',
    (change) => {
      expect(read(change)).toBeNull()
    },
  )

  test('menolak teks yang bukan token', () => {
    expect(readIdToken('bukan-token', 'opus', 'n', 0)).toBeNull()
    expect(readIdToken('a.b.c', 'opus', 'n', 0)).toBeNull()
  })
})

describe('peminjaman', () => {
  let a: string
  let b: string

  beforeEach(async () => {
    a = (await findOrCreateGoogleReader(db, 'g-1', 'Warga')).id
    b = (await findOrCreateGoogleReader(db, 'g-2', 'Tetangga')).id
  })

  test('membatasi jumlah buku dan membuka jatah setelah dikembalikan', async () => {
    const slugs = BOOKS.slice(0, MAX_LOANS + 1).map(({ slug }) => slug)
    for (const slug of slugs.slice(0, MAX_LOANS)) expect(await borrowBook(db, a, slug)).toBe(true)
    expect(await borrowBook(db, a, slugs[MAX_LOANS])).toBe(false)
    expect(await borrowBook(db, a, slugs[0])).toBe(true)
    expect(await borrowBook(db, b, slugs[MAX_LOANS])).toBe(true)

    await returnBook(db, a, slugs[0])
    expect(await borrowBook(db, a, slugs[MAX_LOANS])).toBe(true)
    expect(await listLoans(db, a)).toHaveLength(MAX_LOANS)
  })

  test('pinjaman berakhir dan barisnya terhapus setelah tenggat', async () => {
    const now = Date.now()
    await borrowBook(db, a, BOOKS[0].slug, now)
    const later = now + LOAN_DAYS * DAY_MS + 1
    expect(await listLoans(db, a, later)).toEqual([])
    await borrowBook(db, b, BOOKS[1].slug, later)
    expect((await db.execute('SELECT reader_id FROM loans')).rows).toHaveLength(1)
  })
})

describe('pilihan basis data', () => {
  beforeEach(() => {
    for (const name of ['DATABASE_URL', 'DATABASE_AUTH_TOKEN', 'TURSO_DATABASE_URL', 'TURSO_AUTH_TOKEN']) vi.stubEnv(name, '')
  })
  afterEach(() => {
    vi.unstubAllEnvs()
  })

  test('memakai variabel dari integrasi Turso', () => {
    vi.stubEnv('TURSO_DATABASE_URL', 'libsql://opus.test')
    vi.stubEnv('TURSO_AUTH_TOKEN', 'token-uji')
    expect(resolveDatabase()).toEqual({ url: 'libsql://opus.test', authToken: 'token-uji' })
  })

  test('DATABASE_URL yang diisi sendiri lebih diutamakan', () => {
    vi.stubEnv('TURSO_DATABASE_URL', 'libsql://opus.test')
    vi.stubEnv('DATABASE_URL', 'file:lain.db')
    expect(resolveDatabase()).toEqual({ url: 'file:lain.db', authToken: undefined })
  })
})

describe('alamat kembali', () => {
  test.each([
    ['/buku/malin-kundang', '/buku/malin-kundang'],
    ['https://lain.test', '/akun'],
    ['//lain.test', '/akun'],
    ['/\\lain.test', '/akun'],
    [null, '/akun'],
  ])('%s menjadi %s', (value, expected) => {
    expect(toReturnPath(value)).toBe(expected)
  })
})
