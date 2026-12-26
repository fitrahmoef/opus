import { randomUUID } from 'node:crypto'
import type { Client } from '@libsql/client'
import { hashPassword, verifyPassword } from '@/lib/password'
import { attemptSignIn, UNKNOWN_HASH, type SignInFailure } from '@/lib/signIn'

export interface Reader {
  id: string
  name: string
}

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

export function signInReader(
  db: Client,
  username: string,
  password: string,
  now = Date.now(),
): Promise<Reader | SignInFailure> {
  return attemptSignIn(db, username, now, async () => {
    const { rows } = await db.execute({
      sql: 'SELECT id, display_name, password_hash FROM readers WHERE username = ?',
      args: [username],
    })
    const isMatch = await verifyPassword(password, rows[0] ? String(rows[0].password_hash) : UNKNOWN_HASH)
    return rows[0] && isMatch ? { id: String(rows[0].id), name: String(rows[0].display_name) } : null
  })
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
