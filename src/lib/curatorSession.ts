import { cookies } from 'next/headers'
import { redirect } from 'next/navigation'
import { cache } from 'react'
import { findCurator, type Curator } from '@/lib/curators'
import { getDatabase } from '@/lib/db'
import { cookieOptions, getSessionSecret, readToken, signToken } from '@/lib/session'

const COOKIE_NAME = 'opus_kurator'
const SESSION_SECONDS = 8 * 60 * 60

export function isCuratorConfigured(): boolean {
  return Boolean(process.env.CURATOR_PASSCODE && getSessionSecret())
}

/** Akunnya dicek ke basis data, jadi kurator yang dihapus langsung kehilangan akses. */
export const getCurator = cache(async (): Promise<Curator | null> => {
  const secret = getSessionSecret()
  const token = (await cookies()).get(COOKIE_NAME)?.value
  const id = secret && token ? readToken('kurator', token, secret, Date.now()) : null
  return id ? findCurator(await getDatabase(), id) : null
})

/** Dipanggil di setiap halaman dan aksi kurator selain halaman masuk. */
export async function requireCurator(): Promise<Curator> {
  return (await getCurator()) ?? redirect('/kurator')
}

export async function openCuratorSession(curatorId: string): Promise<void> {
  const secret = getSessionSecret()
  if (!secret) throw new Error('SESSION_SECRET belum diisi')
  const token = signToken('kurator', curatorId, Date.now() + SESSION_SECONDS * 1000, secret)
  ;(await cookies()).set(COOKIE_NAME, token, cookieOptions(SESSION_SECONDS))
}

export async function closeCuratorSession(): Promise<void> {
  ;(await cookies()).delete(COOKIE_NAME)
}
