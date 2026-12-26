'use server'

import { revalidatePath } from 'next/cache'
import { listPlaceholders, TEXT_ENTRIES } from '@/data/siteText'
import type { FormState } from '@/lib/curatorForms'
import { requireCurator } from '@/lib/curatorSession'
import { getDatabase } from '@/lib/db'
import { deleteImage, saveImage } from '@/lib/images'
import { saveTexts, saveTheme } from '@/lib/siteContent'
import { findUnreadable, SITE_IMAGE_NAMES, THEME_COLORS, THEME_NAMES, type ThemeOverrides } from '@/lib/siteTheme'
import { readImage } from '@/lib/uploads'
import type { FieldErrors } from '@/lib/validation'

const MAX_TEXT_LENGTH = 6000
const FAILED = 'Belum tersimpan. Periksa kolom yang ditandai.'

const hasErrors = (errors: FieldErrors) => Object.keys(errors).length > 0

function finish(message: string): FormState {
  revalidatePath('/', 'layout')
  return { errors: {}, message, isSaved: true }
}

export async function submitTexts(_previous: FormState, formData: FormData): Promise<FormState> {
  await requireCurator()
  const errors: FieldErrors = {}
  const texts: Record<string, string> = {}
  for (const { key, text } of TEXT_ENTRIES) {
    const value = formData.get(key)
    if (typeof value !== 'string') continue
    texts[key] = value.trim().replace(/\r\n/g, '\n')
    const unknown = listPlaceholders(texts[key]).filter((name) => !listPlaceholders(text).includes(name))
    if (texts[key].length > MAX_TEXT_LENGTH) errors[key] = `Maksimal ${MAX_TEXT_LENGTH} karakter.`
    else if (unknown.length > 0) errors[key] = `${unknown.join(', ')} tidak dikenal di tulisan ini.`
  }
  if (hasErrors(errors)) return { errors, message: FAILED }
  await saveTexts(await getDatabase(), texts)
  return finish('Tulisan tersimpan dan langsung berlaku di situs.')
}

export async function submitTheme(_previous: FormState, formData: FormData): Promise<FormState> {
  await requireCurator()
  const isReset = formData.has('bawaan')
  const theme: ThemeOverrides = Object.fromEntries(
    THEME_NAMES.map((name) => [name, isReset ? THEME_COLORS[name].color : String(formData.get(name) ?? '').toLowerCase()]),
  )
  const errors: FieldErrors = {}
  for (const name of THEME_NAMES) {
    if (!/^#[0-9a-f]{6}$/.test(theme[name]!)) errors[name] = 'Pilih warna yang sah.'
  }
  if (!hasErrors(errors)) {
    for (const name of findUnreadable(theme)) {
      errors[name] =
        THEME_COLORS[name].pairs === 'putih'
          ? 'Terlalu terang untuk tulisan putih. Pilih yang lebih gelap.'
          : 'Terlalu mirip warna tulisan. Pilih yang lebih terang.'
    }
  }
  if (hasErrors(errors)) return { errors, message: FAILED }
  await saveTheme(await getDatabase(), theme)
  return finish(isReset ? 'Warna kembali ke bawaan.' : 'Warna tersimpan dan langsung berlaku di situs.')
}

export async function submitImages(_previous: FormState, formData: FormData): Promise<FormState> {
  await requireCurator()
  const uploads = await Promise.all(
    SITE_IMAGE_NAMES.map(async (name) => ({ name, upload: await readImage(formData.get(name)) })),
  )
  const errors: FieldErrors = Object.fromEntries(
    uploads.flatMap(({ name, upload }) => ('error' in upload ? [[name, upload.error]] : [])),
  )
  if (hasErrors(errors)) return { errors, message: FAILED }

  const db = await getDatabase()
  for (const { name, upload } of uploads) {
    if ('file' in upload && upload.file) await saveImage(db, `situs/${name}`, upload.file)
    else if (formData.has(`hapus-${name}`)) await db.execute(deleteImage(`situs/${name}`))
  }
  return finish('Gambar tersimpan dan langsung berlaku di situs.')
}
