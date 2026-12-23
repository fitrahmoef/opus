import { createHmac } from 'node:crypto'
import { cookies } from 'next/headers'
import { cache } from 'react'
import { getDatabase } from '@/lib/db'
import { findReader, type Reader } from '@/lib/readers'
import { getSessionSecret, safeEqual } from '@/lib/session'

const COOKIE_NAME = 'opus_pembaca'
const SESSION_DAYS = 14

export function signReaderToken(readerId: string, expiresAt: number, secret: string): string {
  const payload = `${readerId}.${expiresAt}`
  // Awalan "pembaca" membuat tanda tangan ini tidak bisa dipakai sebagai sesi kurator.
  return `${payload}.${createHmac('sha256', secret).update(`pembaca.${payload}`).digest('hex')}`
}

export function readReaderToken(token: string, secret: string, now: number): string | null {
  const [readerId, expires] = token.split('.')
  const expiresAt = Number(expires)
  if (!readerId || !Number.isFinite(expiresAt) || expiresAt <= now) return null
  return safeEqual(token, signReaderToken(readerId, expiresAt, secret)) ? readerId : null
}

export const getReader = cache(async (): Promise<Reader | null> => {
  const secret = getSessionSecret()
  const token = (await cookies()).get(COOKIE_NAME)?.value
  const readerId = secret && token ? readReaderToken(token, secret, Date.now()) : null
  return readerId ? findReader(await getDatabase(), readerId) : null
})

export async function openReaderSession(readerId: string): Promise<void> {
  const secret = getSessionSecret()
  if (!secret) throw new Error('SESSION_SECRET belum diisi')
  const maxAge = SESSION_DAYS * 24 * 60 * 60
  ;(await cookies()).set(COOKIE_NAME, signReaderToken(readerId, Date.now() + maxAge * 1000, secret), {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    maxAge,
  })
}

export async function closeReaderSession(): Promise<void> {
  ;(await cookies()).delete(COOKIE_NAME)
}
