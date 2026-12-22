import { randomUUID } from 'node:crypto'
import type { Client, Row } from '@libsql/client'
import { slugify, splitLines } from '@/lib/text'
import type {
  Archive,
  ArchiveSummary,
  Category,
  QuizQuestion,
  Recording,
  VerificationStatus,
} from '@/lib/types'
import type { ContributionInput, ReviewInput } from '@/lib/validation'

const text = (row: Row, column: string) => String(row[column])
const optionalText = (row: Row, column: string) =>
  row[column] === null ? null : String(row[column])

function toArchive(row: Row): Archive {
  return {
    id: text(row, 'id'),
    slug: text(row, 'slug'),
    title: text(row, 'title'),
    category: text(row, 'category') as Category,
    region: text(row, 'region'),
    language: text(row, 'language'),
    speechLang: text(row, 'speech_lang'),
    script: optionalText(row, 'script'),
    summary: text(row, 'summary'),
    contentLocal: text(row, 'content_local'),
    contentId: text(row, 'content_id'),
    audioUrl: optionalText(row, 'audio_url'),
    sourceName: text(row, 'source_name'),
    sourceUrl: optionalText(row, 'source_url'),
    recordedYear: row.recorded_year === null ? null : Number(row.recorded_year),
    licenseType: text(row, 'license_type'),
    verificationStatus: text(row, 'verification_status') as VerificationStatus,
    contributorName: optionalText(row, 'contributor_name'),
    curatorNote: optionalText(row, 'curator_note'),
    quiz: JSON.parse(text(row, 'quiz')) as QuizQuestion[],
    createdAt: text(row, 'created_at'),
    updatedAt: text(row, 'updated_at'),
  }
}

export function toSummary(archive: Archive): ArchiveSummary {
  const { slug, title, category, region, language, summary } = archive
  return {
    slug,
    title,
    category,
    region,
    language,
    summary,
    openingLine: splitLines(archive.contentLocal)[0] ?? '',
    hasQuiz: archive.quiz.length > 0,
    hasRecording: archive.audioUrl !== null,
  }
}

export async function listArchives(
  db: Client,
  status: VerificationStatus,
): Promise<Archive[]> {
  const result = await db.execute({
    sql: 'SELECT * FROM archives WHERE verification_status = ? ORDER BY created_at DESC',
    args: [status],
  })
  return result.rows.map(toArchive)
}

export async function findVerifiedArchive(db: Client, slug: string): Promise<Archive | null> {
  const result = await db.execute({
    sql: "SELECT * FROM archives WHERE slug = ? AND verification_status = 'verified'",
    args: [slug],
  })
  return result.rows[0] ? toArchive(result.rows[0]) : null
}

export async function findArchiveById(db: Client, id: string): Promise<Archive | null> {
  const result = await db.execute({ sql: 'SELECT * FROM archives WHERE id = ?', args: [id] })
  return result.rows[0] ? toArchive(result.rows[0]) : null
}

export async function createContribution(
  db: Client,
  input: ContributionInput,
  recording: Recording | null,
): Promise<string> {
  const id = randomUUID()
  // Potongan id mencegah bentrok ketika dua kontribusi berjudul sama.
  const slug = `${slugify(input.title)}-${id.slice(0, 6)}`
  const now = new Date().toISOString()

  await db.batch(
    [
      {
        sql: `INSERT INTO archives (
          id, slug, title, category, region, language, speech_lang, summary,
          content_local, content_id, audio_url, source_name, recorded_year, license_type,
          verification_status, contributor_name, created_at, updated_at
        ) VALUES (?, ?, ?, ?, ?, ?, 'id-ID', ?, ?, ?, ?, ?, ?, ?, 'pending', ?, ?, ?)`,
        args: [
          id,
          slug,
          input.title,
          input.category,
          input.region,
          input.language,
          input.summary,
          input.contentLocal,
          input.contentId,
          recording ? `/api/rekaman/${id}` : null,
          input.sourceName,
          input.recordedYear,
          input.licenseType,
          input.contributorName,
          now,
          now,
        ],
      },
      ...(recording
        ? [
            {
              sql: 'INSERT INTO recordings (archive_id, mime, data) VALUES (?, ?, ?)',
              args: [id, recording.mime, recording.data],
            },
          ]
        : []),
    ],
    'write',
  )
  return id
}

const STATUS_BY_DECISION = {
  revise: 'pending',
  approve: 'verified',
  reject: 'rejected',
} as const satisfies Record<ReviewInput['decision'], VerificationStatus>

/** Mengembalikan false bila entri sudah diputuskan lebih dulu oleh kurator lain. */
export async function reviewContribution(db: Client, input: ReviewInput): Promise<boolean> {
  const result = await db.execute({
    sql: `UPDATE archives SET
        title = ?, summary = ?, content_local = ?, content_id = ?, source_name = ?,
        curator_note = ?, verification_status = ?, updated_at = ?
      WHERE id = ? AND verification_status = 'pending'`,
    args: [
      input.title,
      input.summary,
      input.contentLocal,
      input.contentId,
      input.sourceName,
      input.curatorNote,
      STATUS_BY_DECISION[input.decision],
      new Date().toISOString(),
      input.id,
    ],
  })
  return result.rowsAffected === 1
}

export async function findRecording(db: Client, archiveId: string): Promise<Recording | null> {
  const result = await db.execute({
    sql: 'SELECT mime, data FROM recordings WHERE archive_id = ?',
    args: [archiveId],
  })
  const row = result.rows[0]
  if (!row) return null
  return { mime: text(row, 'mime'), data: new Uint8Array(row.data as ArrayBuffer) }
}
