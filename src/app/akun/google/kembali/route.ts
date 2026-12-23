import { NextResponse, type NextRequest } from 'next/server'
import { z } from 'zod'
import { getDatabase } from '@/lib/db'
import { exchangeCode, getGoogleConfig } from '@/lib/google'
import { openReaderSession } from '@/lib/readerSession'
import { findOrCreateGoogleReader } from '@/lib/readers'
import { toReturnPath } from '@/lib/returnPath'

const attemptSchema = z.object({
  state: z.string(),
  nonce: z.string(),
  verifier: z.string(),
  returnPath: z.string(),
})

function readAttempt(cookie: string | undefined) {
  try {
    return attemptSchema.parse(JSON.parse(cookie ?? ''))
  } catch {
    return null
  }
}

async function signIn(request: NextRequest): Promise<string | null> {
  const config = getGoogleConfig()
  const attempt = readAttempt(request.cookies.get('opus_google')?.value)
  const { searchParams, origin } = request.nextUrl
  const code = searchParams.get('code')
  if (!config || !attempt || !code || searchParams.get('state') !== attempt.state) return null

  const profile = await exchangeCode(config, attempt, code, `${origin}/akun/google/kembali`)
  if (!profile) return null
  const reader = await findOrCreateGoogleReader(await getDatabase(), profile.googleId, profile.name)
  await openReaderSession(reader.id)
  return toReturnPath(attempt.returnPath)
}

export async function GET(request: NextRequest) {
  const destination = await signIn(request).catch((error: unknown) => {
    console.error('Masuk dengan Google gagal:', error)
    return null
  })
  const response = NextResponse.redirect(new URL(destination ?? '/akun?gagal=google', request.nextUrl.origin))
  response.cookies.set('opus_google', '', { path: '/akun/google', maxAge: 0 })
  return response
}
