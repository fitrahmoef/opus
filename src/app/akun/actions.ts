'use server'

import { redirect } from 'next/navigation'
import { getDatabase } from '@/lib/db'
import { closeReaderSession, openReaderSession } from '@/lib/readerSession'
import { registerReader, signInReader } from '@/lib/readers'
import { toReturnPath } from '@/lib/returnPath'
import { getSessionSecret } from '@/lib/session'
import { accountSchema, toFieldErrors, type FieldErrors } from '@/lib/validation'

export interface AccountState {
  username: string
  errors: FieldErrors
  message: string | null
}

export async function enterAccount(_previous: AccountState, formData: FormData): Promise<AccountState> {
  const username = String(formData.get('username') ?? '')
  const fail = (message: string | null, errors: FieldErrors = {}) => ({ username, errors, message })
  if (!getSessionSecret()) return fail('Akun belum bisa dipakai. SESSION_SECRET belum diisi di server.')

  const parsed = accountSchema.safeParse(Object.fromEntries(formData))
  if (!parsed.success) return fail(null, toFieldErrors(parsed.error))

  const db = await getDatabase()
  const { username: name, password, intent } = parsed.data
  if (intent === 'daftar') {
    const reader = await registerReader(db, name, password)
    if (!reader) return fail(null, { username: 'Nama ini sudah dipakai. Coba nama lain.' })
    await openReaderSession(reader.id)
  } else {
    const result = await signInReader(db, name, password)
    if ('failure' in result) {
      return fail(
        result.failure === 'locked'
          ? 'Terlalu banyak percobaan. Coba lagi 15 menit lagi.'
          : 'Nama pengguna atau kata sandi salah.',
      )
    }
    await openReaderSession(result.reader.id)
  }
  redirect(toReturnPath(formData.get('kembali')))
}

export async function leaveAccount(): Promise<void> {
  await closeReaderSession()
  redirect('/akun')
}
