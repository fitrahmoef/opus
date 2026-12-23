import { NextResponse, type NextRequest } from 'next/server'
import { createAttempt, createAuthUrl, getGoogleConfig, getSignInOrigin } from '@/lib/google'
import { toReturnPath } from '@/lib/returnPath'

const ATTEMPT_SECONDS = 600

export function GET(request: NextRequest) {
  const config = getGoogleConfig()
  if (!config) return NextResponse.redirect(new URL('/akun?gagal=google', request.nextUrl.origin))

  // Cookie percobaan harus dibuat di domain yang sama dengan alamat kembalinya.
  const origin = getSignInOrigin(request.nextUrl.origin)
  if (origin !== request.nextUrl.origin) {
    return NextResponse.redirect(new URL(request.nextUrl.pathname + request.nextUrl.search, origin))
  }

  const attempt = createAttempt()
  const returnPath = toReturnPath(request.nextUrl.searchParams.get('kembali'))
  const redirectUri = `${origin}/akun/google/kembali`
  const response = NextResponse.redirect(createAuthUrl(config, attempt, redirectUri))
  response.cookies.set('opus_google', JSON.stringify({ ...attempt, returnPath }), {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    path: '/akun/google',
    maxAge: ATTEMPT_SECONDS,
  })
  return response
}
