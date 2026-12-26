'use server'

import { revalidatePath } from 'next/cache'
import type { FormState } from '@/lib/curatorForms'
import { addCurator, removeCurator } from '@/lib/curators'
import { requireCurator } from '@/lib/curatorSession'
import { getDatabase } from '@/lib/db'
import { accountSchema, toFieldErrors } from '@/lib/validation'

export async function submitCurator(_previous: FormState, formData: FormData): Promise<FormState> {
  await requireCurator()
  const parsed = accountSchema.safeParse({ ...Object.fromEntries(formData), intent: 'daftar' })
  if (!parsed.success) return { errors: toFieldErrors(parsed.error), message: null }

  const { username, password } = parsed.data
  if (!(await addCurator(await getDatabase(), username, password))) {
    return { errors: { username: 'Nama ini sudah dipakai kurator lain.' }, message: null }
  }
  revalidatePath('/kurator/akun')
  return { errors: {}, message: `${username} sekarang bisa masuk ke panel kurator.`, isSaved: true }
}

export async function deleteCurator(formData: FormData): Promise<void> {
  await requireCurator()
  await removeCurator(await getDatabase(), String(formData.get('id') ?? ''))
  revalidatePath('/kurator/akun')
}
