import { NextResponse, type NextRequest } from 'next/server'
import { listArchives } from '@/lib/archives'
import { answerFromSearch, askModel, askSchema, getModelConfig, takeAskQuota } from '@/lib/ask'
import { searchPassages, toPassages } from '@/lib/askSearch'
import { listBooks } from '@/lib/books'
import { getDatabase } from '@/lib/db'
import { getSessionSecret } from '@/lib/session'

export const maxDuration = 30

export async function POST(request: NextRequest) {
  const parsed = askSchema.safeParse(await request.json().catch(() => null))
  if (!parsed.success) {
    return NextResponse.json({ error: 'Tulis pertanyaan antara 2 dan 300 huruf.' }, { status: 400 })
  }

  const input = parsed.data
  const db = await getDatabase()
  const [archives, books] = await Promise.all([listArchives(db, 'verified'), listBooks(db)])
  const passages = searchPassages(toPassages(archives, books), input.question, {
    previousQuestion: input.history.findLast(({ role }) => role === 'user')?.text,
    currentPath: input.currentPath,
  })

  const config = getModelConfig()
  const secret = getSessionSecret()
  const address = request.headers.get('x-forwarded-for')?.split(',')[0].trim() ?? 'lokal'
  if (input.useAi && config && secret && (await takeAskQuota(db, address, secret))) {
    try {
      return NextResponse.json(await askModel(config, input, passages))
    } catch (error) {
      console.error('Tanya jawab gagal:', error)
    }
  }
  return NextResponse.json(answerFromSearch(passages, input.useAi))
}
