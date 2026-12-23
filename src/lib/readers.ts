import { randomUUID } from 'node:crypto'
import type { Client } from '@libsql/client'
import { hashPassword, verifyPassword } from '@/lib/password'

const MAX_FAILURES = 5
const LOCK_MINUTES = 15
// Pembanding untuk nama yang tidak terdaftar, supaya lama jawabannya tetap sama.
const UNKNOWN_READER_HASH = `${'0'.repeat(32)}:${'0'.repeat(128)}`

export interface Reader {
  id: string
  name: string
}

export type SignInResult = { reader: Reader } | { failure: 'wrong' | 'locked' }

export async function findReader(db: Client, id: string): Promise<Reader | null> {
  const { rows } = await db.execute({ sql: 'SELECT id, display_name FROM readers WHERE id = ?', args: [id] })
  return rows[0] ? { id: String(rows[0].id), name: String(rows[0].display_name) } : null
}

/** Mengembalikan null bila nama pengguna sudah dipakai. */
export async function registerReader(db: Client, username: string, password: string): Promise<Reader | null> {
  const id = randomUUID()
  const result = await db.execute({
    sql: `INSERT INTO readers (id, username, display_name, password_hash, created_at)
      VALUES (?, ?, ?, ?, ?) ON CONFLICT (username) DO NOTHING`,
    args: [id, username, username, await hashPassword(password), new Date().toISOString()],
  })
  return result.rowsAffected === 1 ? { id, name: username } : null
}

export async function signInReader(
  db: Client,
  username: string,
  password: string,
  now = Date.now(),
): Promise<SignInResult> {
  const failures = await db.execute({
    sql: 'SELECT failures FROM login_failures WHERE username = ? AND expires_at > ?',
    args: [username, now],
  })
  if (Number(failures.rows[0]?.failures ?? 0) >= MAX_FAILURES) return { failure: 'locked' }

  const { rows } = await db.execute({
    sql: 'SELECT id, display_name, password_hash FROM readers WHERE username = ?',
    args: [username],
  })
  const row = rows[0]
  const isMatch = await verifyPassword(password, row ? String(row.password_hash) : UNKNOWN_READER_HASH)

  if (!row || !isMatch) {
    await db.batch(
      [
        { sql: 'DELETE FROM login_failures WHERE expires_at <= ?', args: [now] },
        {
          sql: `INSERT INTO login_failures (username, failures, expires_at) VALUES (?, 1, ?)
            ON CONFLICT (username) DO UPDATE SET failures = failures + 1, expires_at = excluded.expires_at`,
          args: [username, now + LOCK_MINUTES * 60_000],
        },
      ],
      'write',
    )
    return { failure: 'wrong' }
  }

  await db.execute({ sql: 'DELETE FROM login_failures WHERE username = ?', args: [username] })
  return { reader: { id: String(row.id), name: String(row.display_name) } }
}

export async function findOrCreateGoogleReader(db: Client, googleId: string, name: string): Promise<Reader> {
  await db.execute({
    sql: `INSERT INTO readers (id, google_id, display_name, created_at)
      VALUES (?, ?, ?, ?) ON CONFLICT (google_id) DO NOTHING`,
    args: [randomUUID(), googleId, name, new Date().toISOString()],
  })
  const { rows } = await db.execute({
    sql: 'SELECT id, display_name FROM readers WHERE google_id = ?',
    args: [googleId],
  })
  return { id: String(rows[0].id), name: String(rows[0].display_name) }
}
