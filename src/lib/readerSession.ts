import { cookies } from 'next/headers'
import { cache } from 'react'
import { getDatabase } from '@/lib/db'
import { findReader, type Reader } from '@/lib/readers'
import { cookieOptions, getSessionSecret, readToken, signToken } from '@/lib/session'

const COOKIE_NAME = 'opus_pembaca'
const SESSION_SECONDS = 14 * 24 * 60 * 60

export const getReader = cache(async (): Promise<Reader | null> => {
  const secret = getSessionSecret()
  const token = (await cookies()).get(COOKIE_NAME)?.value
  const readerId = secret && token ? readToken('pembaca', token, secret, Date.now()) : null
  return readerId ? findReader(await getDatabase(), readerId) : null
})

export async function openReaderSession(readerId: string): Promise<void> {
  const secret = getSessionSecret()
  if (!secret) throw new Error('SESSION_SECRET belum diisi')
  const token = signToken('pembaca', readerId, Date.now() + SESSION_SECONDS * 1000, secret)
  ;(await cookies()).set(COOKIE_NAME, token, cookieOptions(SESSION_SECONDS))
}

export async function closeReaderSession(): Promise<void> {
  ;(await cookies()).delete(COOKIE_NAME)
}
