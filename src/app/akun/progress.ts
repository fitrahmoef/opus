'use server'

import { z } from 'zod'
import { getDatabase } from '@/lib/db'
import { loadProgress, recordQuizzes, removeFromAccount, saveToAccount, type Progress } from '@/lib/progress'
import { getReader } from '@/lib/readerSession'

const slugSchema = z.string().min(1).max(120)
const attemptSchema = z.object({ slug: slugSchema, answers: z.array(z.int().min(0).max(9)).max(20) })
const deviceSchema = z.object({ slugs: z.array(slugSchema).max(500), attempts: z.array(attemptSchema).max(100) })

async function requireReaderId(): Promise<string> {
  const reader = await getReader()
  if (!reader) throw new Error('Sesi masuk sudah berakhir')
  return reader.id
}

export async function changeSaved(slug: string, isSaved: boolean): Promise<void> {
  const readerId = await requireReaderId()
  const db = await getDatabase()
  if (isSaved) await saveToAccount(db, readerId, [slugSchema.parse(slug)])
  else await removeFromAccount(db, readerId, slugSchema.parse(slug))
}

export async function addToAccount(input: z.input<typeof deviceSchema>): Promise<Progress> {
  const readerId = await requireReaderId()
  const { slugs, attempts } = deviceSchema.parse(input)
  const db = await getDatabase()
  await saveToAccount(db, readerId, slugs)
  await recordQuizzes(db, readerId, attempts)
  return loadProgress(db, readerId)
}
