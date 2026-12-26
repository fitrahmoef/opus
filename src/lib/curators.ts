import { randomUUID } from 'node:crypto'
import type { Client } from '@libsql/client'
import { hashPassword, verifyPassword } from '@/lib/password'
import { safeEqual } from '@/lib/session'
import { attemptSignIn, UNKNOWN_HASH, type SignInFailure } from '@/lib/signIn'

/** Kurator utama berasal dari variabel lingkungan, jadi selalu ada walau tabelnya kosong. */
export const MAIN_CURATOR_ID = 'utama'

export interface Curator {
  id: string
  username: string
}

export function getMainCurator(): Curator | null {
  if (!process.env.CURATOR_PASSCODE) return null
  return { id: MAIN_CURATOR_ID, username: (process.env.CURATOR_USERNAME || 'kurator').trim().toLowerCase() }
}

export async function findCurator(db: Client, id: string): Promise<Curator | null> {
  if (id === MAIN_CURATOR_ID) return getMainCurator()
  const { rows } = await db.execute({ sql: 'SELECT id, username FROM curators WHERE id = ?', args: [id] })
  return rows[0] ? { id: String(rows[0].id), username: String(rows[0].username) } : null
}

export async function listCurators(db: Client): Promise<Curator[]> {
  const { rows } = await db.execute('SELECT id, username FROM curators ORDER BY username')
  const main = getMainCurator()
  return [...(main ? [main] : []), ...rows.map((row) => ({ id: String(row.id), username: String(row.username) }))]
}

/** Mengembalikan false bila nama pengguna sudah dipakai kurator lain. */
export async function addCurator(db: Client, username: string, password: string): Promise<boolean> {
  if (username === getMainCurator()?.username) return false
  const result = await db.execute({
    sql: `INSERT INTO curators (id, username, password_hash, created_at)
      VALUES (?, ?, ?, ?) ON CONFLICT (username) DO NOTHING`,
    args: [randomUUID(), username, await hashPassword(password), new Date().toISOString()],
  })
  return result.rowsAffected === 1
}

export async function removeCurator(db: Client, id: string): Promise<void> {
  await db.execute({ sql: 'DELETE FROM curators WHERE id = ?', args: [id] })
}

export function signInCurator(
  db: Client,
  username: string,
  password: string,
  now = Date.now(),
): Promise<Curator | SignInFailure> {
  return attemptSignIn(db, `kurator:${username}`, now, async () => {
    const main = getMainCurator()
    if (main && username === main.username) {
      return safeEqual(password, process.env.CURATOR_PASSCODE!) ? main : null
    }
    const { rows } = await db.execute({
      sql: 'SELECT id, username, password_hash FROM curators WHERE username = ?',
      args: [username],
    })
    const isMatch = await verifyPassword(password, rows[0] ? String(rows[0].password_hash) : UNKNOWN_HASH)
    return rows[0] && isMatch ? { id: String(rows[0].id), username: String(rows[0].username) } : null
  })
}
