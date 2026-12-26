import type { Client } from '@libsql/client'

const MAX_FAILURES = 5
const LOCK_MINUTES = 15
/** Pembanding untuk nama yang tidak terdaftar, supaya lama jawabannya tetap sama. */
export const UNKNOWN_HASH = `${'0'.repeat(32)}:${'0'.repeat(128)}`

export type SignInFailure = { failure: 'wrong' | 'locked' }

/** Menjalankan pemeriksaan sandi dengan batas percobaan. `key` membedakan kurator dari pembaca. */
export async function attemptSignIn<User>(
  db: Client,
  key: string,
  now: number,
  verify: () => Promise<User | null>,
): Promise<User | SignInFailure> {
  const { rows } = await db.execute({
    sql: 'SELECT failures FROM login_failures WHERE username = ? AND expires_at > ?',
    args: [key, now],
  })
  if (Number(rows[0]?.failures ?? 0) >= MAX_FAILURES) return { failure: 'locked' }

  const user = await verify()
  if (user) {
    await db.execute({ sql: 'DELETE FROM login_failures WHERE username = ?', args: [key] })
    return user
  }
  await db.batch(
    [
      { sql: 'DELETE FROM login_failures WHERE expires_at <= ?', args: [now] },
      {
        sql: `INSERT INTO login_failures (username, failures, expires_at) VALUES (?, 1, ?)
          ON CONFLICT (username) DO UPDATE SET failures = failures + 1, expires_at = excluded.expires_at`,
        args: [key, now + LOCK_MINUTES * 60_000],
      },
    ],
    'write',
  )
  return { failure: 'wrong' }
}
