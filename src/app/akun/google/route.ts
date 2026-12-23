import { NextResponse, type NextRequest } from 'next/server'
import { createAttempt, createAuthUrl, getGoogleConfig } from '@/lib/google'
import { toReturnPath } from '@/lib/returnPath'

const ATTEMPT_SECONDS = 600

export function GET(request: NextRequest) {
  const config = getGoogleConfig()
  if (!config) return NextResponse.redirect(new URL('/akun?gagal=google', request.nextUrl.origin))

  const attempt = createAttempt()
  const returnPath = toReturnPath(request.nextUrl.searchParams.get('kembali'))
  const redirectUri = `${request.nextUrl.origin}/akun/google/kembali`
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
