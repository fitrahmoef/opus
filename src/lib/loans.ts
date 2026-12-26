import type { Client } from '@libsql/client'

export const MAX_LOANS = 3
export const LOAN_DAYS = 7
export const DAY_MS = 24 * 60 * 60 * 1000

export interface Loan {
  slug: string
  dueAt: number
}

export async function listLoans(db: Client, readerId: string, now = Date.now()): Promise<Loan[]> {
  const { rows } = await db.execute({
    sql: 'SELECT book_slug, due_at FROM loans WHERE reader_id = ? AND due_at > ? ORDER BY due_at',
    args: [readerId, now],
  })
  return rows.map((row) => ({ slug: String(row.book_slug), dueAt: Number(row.due_at) }))
}

// Mengembalikan false bila jatah pinjaman sudah penuh.
export async function borrowBook(db: Client, readerId: string, slug: string, now = Date.now()): Promise<boolean> {
  const [, , held] = await db.batch(
    [
      // Pinjaman yang lewat tenggat dihapus di sini, jadi tabelnya tidak terus membesar.
      { sql: 'DELETE FROM loans WHERE due_at <= ?', args: [now] },
      {
        sql: `INSERT INTO loans (reader_id, book_slug, due_at)
          SELECT ?, ?, ? WHERE (SELECT COUNT(*) FROM loans WHERE reader_id = ?) < ?
          ON CONFLICT (reader_id, book_slug) DO NOTHING`,
        args: [readerId, slug, now + LOAN_DAYS * DAY_MS, readerId, MAX_LOANS],
      },
      { sql: 'SELECT 1 FROM loans WHERE reader_id = ? AND book_slug = ?', args: [readerId, slug] },
    ],
    'write',
  )
  return held.rows.length === 1
}

export async function returnBook(db: Client, readerId: string, slug: string): Promise<void> {
  await db.execute({ sql: 'DELETE FROM loans WHERE reader_id = ? AND book_slug = ?', args: [readerId, slug] })
}
