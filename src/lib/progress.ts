import type { Client } from '@libsql/client'
import { listArchives } from '@/lib/archives'

export interface QuizResult {
  slug: string
  correct: number
  total: number
}

export interface Progress {
  savedSlugs: string[]
  results: QuizResult[]
}

export interface QuizAttempt {
  slug: string
  answers: number[]
}

export async function loadProgress(db: Client, readerId: string): Promise<Progress> {
  const [saved, results] = await db.batch(
    [
      {
        sql: `SELECT slug FROM saved_archives JOIN archives ON id = archive_id
          WHERE reader_id = ? AND verification_status = 'verified'`,
        args: [readerId],
      },
      {
        sql: `SELECT slug, correct, total FROM quiz_results JOIN archives ON id = archive_id
          WHERE reader_id = ? AND verification_status = 'verified'`,
        args: [readerId],
      },
    ],
    'read',
  )
  return {
    savedSlugs: saved.rows.map(({ slug }) => String(slug)),
    results: results.rows.map((row) => ({
      slug: String(row.slug),
      correct: Number(row.correct),
      total: Number(row.total),
    })),
  }
}

export async function saveToAccount(db: Client, readerId: string, slugs: string[]): Promise<void> {
  if (slugs.length === 0) return
  await db.batch(
    slugs.map((slug) => ({
      sql: `INSERT OR IGNORE INTO saved_archives (reader_id, archive_id)
        SELECT ?, id FROM archives WHERE slug = ? AND verification_status = 'verified'`,
      args: [readerId, slug],
    })),
    'write',
  )
}

export async function removeFromAccount(db: Client, readerId: string, slug: string): Promise<void> {
  await db.execute({
    sql: 'DELETE FROM saved_archives WHERE reader_id = ? AND archive_id = (SELECT id FROM archives WHERE slug = ?)',
    args: [readerId, slug],
  })
}

// Nilai dihitung di server dari jawabannya, dan hanya nilai terbaik yang disimpan.
export async function recordQuizzes(db: Client, readerId: string, attempts: QuizAttempt[]): Promise<void> {
  if (attempts.length === 0) return
  const archives = await listArchives(db, 'verified')
  const statements = attempts.flatMap(({ slug, answers }) => {
    const archive = archives.find((item) => item.slug === slug)
    if (!archive || archive.quiz.length === 0 || archive.quiz.length !== answers.length) return []
    const correct = archive.quiz.filter(({ answerIndex }, index) => answerIndex === answers[index]).length
    return {
      sql: `INSERT INTO quiz_results (reader_id, archive_id, correct, total) VALUES (?, ?, ?, ?)
        ON CONFLICT (reader_id, archive_id) DO UPDATE SET correct = excluded.correct, total = excluded.total
        WHERE excluded.total <> total OR excluded.correct > correct`,
      args: [readerId, archive.id, correct, archive.quiz.length],
    }
  })
  if (statements.length > 0) await db.batch(statements, 'write')
}
