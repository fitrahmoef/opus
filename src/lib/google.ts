import { createHash, randomBytes } from 'node:crypto'
import { z } from 'zod'

const AUTH_URL = 'https://accounts.google.com/o/oauth2/v2/auth'
const TOKEN_URL = 'https://oauth2.googleapis.com/token'
const ISSUERS = ['https://accounts.google.com', 'accounts.google.com']

export interface GoogleConfig {
  clientId: string
  clientSecret: string
}

/** Nilai sekali pakai yang disimpan di cookie selama pengunjung berada di halaman Google. */
export interface GoogleAttempt {
  state: string
  nonce: string
  verifier: string
}

const claimsSchema = z.object({
  iss: z.string(),
  aud: z.string(),
  sub: z.string().min(1),
  exp: z.number(),
  nonce: z.string(),
  name: z.string().optional(),
})

export function getGoogleConfig(): GoogleConfig | null {
  const { GOOGLE_CLIENT_ID: clientId, GOOGLE_CLIENT_SECRET: clientSecret } = process.env
  return clientId && clientSecret ? { clientId, clientSecret } : null
}

/** Setiap deployment Vercel punya alamat sendiri, sedangkan Google hanya mengenal domain utama. */
export function getSignInOrigin(origin: string): string {
  const { VERCEL_ENV, VERCEL_PROJECT_PRODUCTION_URL: domain } = process.env
  return VERCEL_ENV === 'production' && domain ? `https://${domain}` : origin
}

export function createAttempt(): GoogleAttempt {
  const random = () => randomBytes(32).toString('base64url')
  return { state: random(), nonce: random(), verifier: random() }
}

export function createAuthUrl(config: GoogleConfig, attempt: GoogleAttempt, redirectUri: string): string {
  const query = new URLSearchParams({
    client_id: config.clientId,
    redirect_uri: redirectUri,
    response_type: 'code',
    // Cukup nama untuk sapaan. Alamat surel tidak diminta.
    scope: 'openid profile',
    state: attempt.state,
    nonce: attempt.nonce,
    code_challenge: createHash('sha256').update(attempt.verifier).digest('base64url'),
    code_challenge_method: 'S256',
    prompt: 'select_account',
  })
  return `${AUTH_URL}?${query}`
}

export function readIdToken(
  idToken: string,
  clientId: string,
  nonce: string,
  now: number,
): { googleId: string; name: string } | null {
  const payload = idToken.split('.')[1]
  if (!payload) return null
  let json: unknown
  try {
    json = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8'))
  } catch {
    return null
  }
  const claims = claimsSchema.safeParse(json)
  if (!claims.success) return null
  const { iss, aud, sub, exp, nonce: tokenNonce, name } = claims.data
  const isValid = ISSUERS.includes(iss) && aud === clientId && exp * 1000 > now && tokenNonce === nonce
  return isValid ? { googleId: sub, name: name?.trim().slice(0, 60) || 'Pembaca' } : null
}

/** Token diambil langsung dari Google lewat HTTPS, jadi yang diperiksa cukup isi klaimnya. */
export async function exchangeCode(config: GoogleConfig, attempt: GoogleAttempt, code: string, redirectUri: string) {
  const response = await fetch(TOKEN_URL, {
    method: 'POST',
    body: new URLSearchParams({
      code,
      client_id: config.clientId,
      client_secret: config.clientSecret,
      redirect_uri: redirectUri,
      grant_type: 'authorization_code',
      code_verifier: attempt.verifier,
    }),
  })
  if (!response.ok) return null
  const body: unknown = await response.json()
  const parsed = z.object({ id_token: z.string() }).safeParse(body)
  return parsed.success ? readIdToken(parsed.data.id_token, config.clientId, attempt.nonce, Date.now()) : null
}
