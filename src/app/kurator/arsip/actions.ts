'use server'

import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'
import { findArchiveById } from '@/lib/archives'
import { removeArchive, replaceRecording, saveArchive } from '@/lib/curation'
import { archiveFormSchema, parseQuiz, parseWithGroup, type FormState } from '@/lib/curatorForms'
import { requireCurator } from '@/lib/curatorSession'
import { getDatabase } from '@/lib/db'
import { deleteImage, saveImage } from '@/lib/images'
import { readImage, readRecording } from '@/lib/uploads'

export async function submitArchive(_previous: FormState, formData: FormData): Promise<FormState> {
  await requireCurator()
  const fields = Object.fromEntries(formData)
  const parsed = parseWithGroup(archiveFormSchema, fields, parseQuiz(fields))
  const [photo, recording] = await Promise.all([readImage(formData.get('foto')), readRecording(formData.get('rekaman'))])
  if ('errors' in parsed || 'error' in photo || 'error' in recording) {
    return {
      errors: {
        ...('errors' in parsed ? parsed.errors : {}),
        ...('error' in photo ? { foto: photo.error } : {}),
        ...('error' in recording ? { rekaman: recording.error } : {}),
      },
      message: 'Belum tersimpan. Periksa kolom yang ditandai.',
    }
  }

  const db = await getDatabase()
  const id = String(formData.get('id') ?? '') || null
  if (id && !(await findArchiveById(db, id))) return { errors: {}, message: 'Arsip ini sudah dihapus.' }

  const savedId = await saveArchive(db, id, { ...parsed.data.fields, quiz: parsed.data.group })
  if (photo.file) await saveImage(db, `arsip/${savedId}`, photo.file)
  else if (formData.has('hapusFoto')) await db.execute(deleteImage(`arsip/${savedId}`))
  if (recording.file) await replaceRecording(db, savedId, recording.file)
  else if (formData.has('hapusRekaman')) await replaceRecording(db, savedId, null)

  if (!id) redirect(`/kurator/arsip/${savedId}?baru=1`)
  revalidatePath('/', 'layout')
  return { errors: {}, message: 'Tersimpan dan langsung berlaku di situs.', isSaved: true }
}

export async function deleteArchive(formData: FormData): Promise<void> {
  await requireCurator()
  await removeArchive(await getDatabase(), String(formData.get('id') ?? ''))
  revalidatePath('/', 'layout')
  redirect('/kurator/arsip')
}
