'use server'

import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'
import { mapAssetSchema, type FormState } from '@/lib/curatorForms'
import { requireCurator } from '@/lib/curatorSession'
import { getDatabase } from '@/lib/db'
import { deleteImage, saveImage } from '@/lib/images'
import { listMapAssets, removeMapAsset, saveMapAsset } from '@/lib/mapAssets'
import { findPlaceProblem, MAX_MAP_ASSETS } from '@/lib/mapPlaces'
import { readImage } from '@/lib/uploads'
import { toFieldErrors } from '@/lib/validation'

export async function submitMapAsset(_previous: FormState, formData: FormData): Promise<FormState> {
  await requireCurator()
  const parsed = mapAssetSchema.safeParse(Object.fromEntries(formData))
  const photo = await readImage(formData.get('foto'))
  if (!parsed.success || 'error' in photo) {
    return {
      errors: { ...(parsed.success ? {} : toFieldErrors(parsed.error)), ...('error' in photo ? { foto: photo.error } : {}) },
      message: 'Belum tersimpan. Periksa kolom yang ditandai.',
    }
  }

  const db = await getDatabase()
  const id = String(formData.get('id') ?? '') || null
  const assets = await listMapAssets(db)
  if (id && !assets.some((asset) => asset.id === id)) return { errors: {}, message: 'Aset ini sudah dihapus.' }
  if (!id && assets.length >= MAX_MAP_ASSETS) {
    return { errors: {}, message: `Peta sudah memuat ${MAX_MAP_ASSETS} aset. Hapus satu dulu.` }
  }
  const problem = findPlaceProblem(
    [parsed.data.east, parsed.data.north],
    assets.filter((asset) => asset.id !== id),
  )
  if (problem) return { errors: {}, message: problem }

  const savedId = await saveMapAsset(db, id, parsed.data)
  if (photo.file) await saveImage(db, `peta/${savedId}`, photo.file)
  else if (formData.has('hapusFoto')) await db.execute(deleteImage(`peta/${savedId}`))
  revalidatePath('/', 'layout')
  redirect('/kurator/peta?tersimpan=1')
}

export async function deleteMapAsset(formData: FormData): Promise<void> {
  await requireCurator()
  await removeMapAsset(await getDatabase(), String(formData.get('id') ?? ''))
  revalidatePath('/', 'layout')
  redirect('/kurator/peta')
}
