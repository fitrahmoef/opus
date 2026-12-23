const FALLBACK = '/akun'

/** Hanya menerima alamat di situs ini, supaya tautan masuk tidak bisa mengarahkan ke situs lain. */
export function toReturnPath(value: unknown): string {
  if (typeof value !== 'string' || !value.startsWith('/')) return FALLBACK
  const base = 'http://opus.invalid'
  const url = URL.canParse(value, base) ? new URL(value, base) : null
  return url?.origin === base ? url.pathname + url.search : FALLBACK
}
