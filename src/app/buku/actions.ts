'use server'

import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'
import { findBook } from '@/lib/books'
import { getDatabase } from '@/lib/db'
import { borrowBook, returnBook } from '@/lib/loans'
import { getReader } from '@/lib/readerSession'

export async function borrow(formData: FormData): Promise<void> {
  const book = await findBook(await getDatabase(), String(formData.get('slug')))
  if (!book) redirect('/perpustakaan')

  const reader = await getReader()
  if (!reader) redirect(`/akun?kembali=/buku/${book.slug}`)

  const isBorrowed = await borrowBook(await getDatabase(), reader.id, book.slug)
  revalidatePath('/akun')
  redirect(isBorrowed ? `/buku/${book.slug}` : `/buku/${book.slug}?penuh=1`)
}

export async function giveBack(formData: FormData): Promise<void> {
  const reader = await getReader()
  const slug = String(formData.get('slug'))
  if (reader) await returnBook(await getDatabase(), reader.id, slug)
  revalidatePath('/akun')
  revalidatePath(`/buku/${slug}`)
}
