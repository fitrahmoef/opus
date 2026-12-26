import { createHash, createHmac, timingSafeEqual } from 'node:crypto'

const MIN_SECRET_LENGTH = 32

/** Peran ikut ditandatangani, jadi sesi pembaca tidak bisa dipakai sebagai sesi kurator. */
export type SessionRole = 'pembaca' | 'kurator'

/** Kunci penanda tangan cookie, atau null bila belum diisi dengan benar. */
export function getSessionSecret(): string | null {
  const secret = process.env.SESSION_SECRET ?? ''
  return secret.length >= MIN_SECRET_LENGTH ? secret : null
}

export function safeEqual(left: string, right: string): boolean {
  const digest = (value: string) => createHash('sha256').update(value).digest()
  return timingSafeEqual(digest(left), digest(right))
}

export function signToken(role: SessionRole, userId: string, expiresAt: number, secret: string): string {
  const payload = `${userId}.${expiresAt}`
  return `${payload}.${createHmac('sha256', secret).update(`${role}.${payload}`).digest('hex')}`
}

/** Mengembalikan id pengguna, atau null bila token diubah atau kedaluwarsa. */
export function readToken(role: SessionRole, token: string, secret: string, now: number): string | null {
  const [userId, expires] = token.split('.')
  const expiresAt = Number(expires)
  if (!userId || !Number.isFinite(expiresAt) || expiresAt <= now) return null
  return safeEqual(token, signToken(role, userId, expiresAt, secret)) ? userId : null
}

export const cookieOptions = (maxAge: number) => ({
  httpOnly: true,
  sameSite: 'lax' as const,
  secure: process.env.NODE_ENV === 'production',
  path: '/',
  maxAge,
})
