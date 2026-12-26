'use server'

import { redirect } from 'next/navigation'
import { createContribution } from '@/lib/archives'
import { getDatabase } from '@/lib/db'
import { readRecording } from '@/lib/uploads'
import {
  contributionSchema,
  toFieldErrors,
  type FieldErrors,
} from '@/lib/validation'

export interface ContributionState {
  errors: FieldErrors
  message: string | null
}

export async function submitContribution(
  _previous: ContributionState,
  formData: FormData,
): Promise<ContributionState> {
  // Kolom jebakan ini tersembunyi, jadi hanya bot yang mengisinya.
  if (formData.get('website')) return { errors: {}, message: 'Kontribusi tidak bisa diproses.' }

  const parsed = contributionSchema.safeParse(Object.fromEntries(formData))
  const recordingResult = await readRecording(formData.get('recording'))
  const errors: FieldErrors = {
    ...(parsed.success ? {} : toFieldErrors(parsed.error)),
    ...('error' in recordingResult ? { recording: recordingResult.error } : {}),
  }
  if (!parsed.success || 'error' in recordingResult) {
    return { errors, message: 'Belum terkirim. Periksa kolom yang ditandai.' }
  }

  let id: string
  try {
    id = await createContribution(await getDatabase(), parsed.data, recordingResult.file)
  } catch (error) {
    console.error('Gagal menyimpan kontribusi:', error)
    return { errors: {}, message: 'Kontribusi gagal disimpan. Isianmu masih ada, coba kirim lagi.' }
  }
  redirect(`/kontribusi/status/${id}`)
}
