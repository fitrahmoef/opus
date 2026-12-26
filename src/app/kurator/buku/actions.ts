'use server'

import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'
import { MAX_BOOKS_PER_SHELF, removeBook, saveBook } from '@/lib/books'
import { bookFormSchema, parseChapters, parseWithGroup, type FormState } from '@/lib/curatorForms'
import { requireCurator } from '@/lib/curatorSession'
import { getDatabase } from '@/lib/db'
import { deleteImage, saveImage } from '@/lib/images'
import { readImage } from '@/lib/uploads'

export async function submitBook(_previous: FormState, formData: FormData): Promise<FormState> {
  await requireCurator()
  const fields = Object.fromEntries(formData)
  const parsed = parseWithGroup(bookFormSchema, fields, parseChapters(fields))
  const photo = await readImage(formData.get('foto'))
  if ('errors' in parsed || 'error' in photo) {
    return {
      errors: { ...('errors' in parsed ? parsed.errors : {}), ...('error' in photo ? { foto: photo.error } : {}) },
      message: 'Belum tersimpan. Periksa kolom yang ditandai.',
    }
  }

  const { sourceName, sourceUrl, ...book } = parsed.data.fields
  const slug = String(formData.get('slug') ?? '') || null
  const db = await getDatabase()
  const result = await saveBook(db, slug, {
    ...book,
    chapters: parsed.data.group,
    source: { name: sourceName, url: sourceUrl },
  })
  if ('error' in result) {
    return result.error === 'full'
      ? { errors: { province: `Rak untuk provinsi ini sudah berisi ${MAX_BOOKS_PER_SHELF} buku. Hapus satu dulu.` }, message: 'Belum tersimpan.' }
      : { errors: {}, message: 'Buku ini sudah dihapus.' }
  }
  if (photo.file) await saveImage(db, `buku/${result.slug}`, photo.file)
  else if (formData.has('hapusFoto')) await db.execute(deleteImage(`buku/${result.slug}`))

  if (!slug) redirect(`/kurator/buku/${result.slug}?baru=1`)
  revalidatePath('/', 'layout')
  return { errors: {}, message: 'Tersimpan dan langsung berlaku di situs.', isSaved: true }
}

export async function deleteBook(formData: FormData): Promise<void> {
  await requireCurator()
  await removeBook(await getDatabase(), String(formData.get('id') ?? ''))
  revalidatePath('/', 'layout')
  redirect('/kurator/buku')
}
