'use server'

import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'
import { reviewContribution } from '@/lib/archives'
import { signInCurator } from '@/lib/curators'
import { closeCuratorSession, getCurator, isCuratorConfigured, openCuratorSession, requireCurator } from '@/lib/curatorSession'
import { withdrawContribution } from '@/lib/curation'
import { getDatabase } from '@/lib/db'
import { reviewSchema, toFieldErrors, type FieldErrors } from '@/lib/validation'

export interface LoginState {
  username: string
  error: string | null
}

export interface ReviewState {
  errors: FieldErrors
  message: string | null
}

export async function login(_previous: LoginState, formData: FormData): Promise<LoginState> {
  const username = String(formData.get('username') ?? '')
    .trim()
    .toLowerCase()
  if (!isCuratorConfigured()) return { username, error: 'Panel kurator belum aktif di server ini.' }

  const result = await signInCurator(await getDatabase(), username, String(formData.get('password') ?? ''))
  if ('failure' in result) {
    const error =
      result.failure === 'locked'
        ? 'Terlalu banyak percobaan. Coba lagi 15 menit lagi.'
        : 'Nama pengguna atau kata sandi salah.'
    return { username, error }
  }
  await openCuratorSession(result.id)
  redirect('/kurator')
}

export async function logout(): Promise<void> {
  await closeCuratorSession()
  redirect('/kurator')
}

export async function withdraw(formData: FormData): Promise<void> {
  await requireCurator()
  await withdrawContribution(await getDatabase(), String(formData.get('id') ?? ''))
  revalidatePath('/kurator')
}

export async function submitReview(_previous: ReviewState, formData: FormData): Promise<ReviewState> {
  if (!(await getCurator())) return { errors: {}, message: 'Sesi berakhir. Muat ulang halaman lalu masuk lagi.' }

  const parsed = reviewSchema.safeParse(Object.fromEntries(formData))
  if (!parsed.success) {
    return { errors: toFieldErrors(parsed.error), message: 'Belum tersimpan. Periksa kolom yang ditandai.' }
  }
  if (parsed.data.decision === 'reject' && !parsed.data.curatorNote) {
    return {
      errors: { curatorNote: 'Tulis alasan penolakan agar kontributor bisa memperbaiki.' },
      message: null,
    }
  }

  const isSaved = await reviewContribution(await getDatabase(), parsed.data)
  if (!isSaved) return { errors: {}, message: 'Entri ini sudah diputuskan. Muat ulang halaman.' }

  revalidatePath('/kurator')
  return { errors: {}, message: 'Revisi disimpan.' }
}
