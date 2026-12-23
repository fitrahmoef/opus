import { createHash, createHmac, timingSafeEqual } from 'node:crypto'
import { cookies } from 'next/headers'

const COOKIE_NAME = 'opus_kurator'
const SESSION_HOURS = 8
const MIN_SECRET_LENGTH = 32

/** Kunci penanda tangan cookie, atau null bila belum diisi dengan benar. */
export function getSessionSecret(): string | null {
  const secret = process.env.SESSION_SECRET ?? ''
  return secret.length >= MIN_SECRET_LENGTH ? secret : null
}

export function isCuratorConfigured(): boolean {
  return Boolean(process.env.CURATOR_PASSCODE && getSessionSecret())
}

export function safeEqual(left: string, right: string): boolean {
  const digest = (value: string) => createHash('sha256').update(value).digest()
  return timingSafeEqual(digest(left), digest(right))
}

export function signSession(expiresAt: number, secret: string): string {
  const signature = createHmac('sha256', secret).update(String(expiresAt)).digest('hex')
  return `${expiresAt}.${signature}`
}

export function isSessionValid(token: string, secret: string, now: number): boolean {
  const expiresAt = Number(token.split('.')[0])
  if (!Number.isFinite(expiresAt) || expiresAt <= now) return false
  return safeEqual(token, signSession(expiresAt, secret))
}

export async function isCurator(): Promise<boolean> {
  if (!isCuratorConfigured()) return false
  const token = (await cookies()).get(COOKIE_NAME)?.value
  return token ? isSessionValid(token, process.env.SESSION_SECRET!, Date.now()) : false
}

export async function openCuratorSession(passcode: string): Promise<boolean> {
  if (!isCuratorConfigured() || !safeEqual(passcode, process.env.CURATOR_PASSCODE!)) return false

  const maxAge = SESSION_HOURS * 60 * 60
  const token = signSession(Date.now() + maxAge * 1000, process.env.SESSION_SECRET!)
  ;(await cookies()).set(COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    maxAge,
  })
  return true
}

export async function closeCuratorSession(): Promise<void> {
  ;(await cookies()).delete(COOKIE_NAME)
}
