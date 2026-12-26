import { randomUUID } from 'node:crypto'
import type { Client } from '@libsql/client'
import { BOOKS } from '@/data/books'
import { listArchives } from '@/lib/archives'
import type { ArchiveInput } from '@/lib/curatorForms'
import { deleteImage } from '@/lib/images'
import { slugify } from '@/lib/text'
import type { Archive, Recording } from '@/lib/types'

export interface CollectionActivity {
  readers: number
  activeLoans: number
}

export async function countActivity(db: Client, now = Date.now()): Promise<CollectionActivity> {
  const { rows } = await db.execute({
    sql: `SELECT (SELECT COUNT(*) FROM readers) AS readers,
      (SELECT COUNT(*) FROM loans WHERE due_at > ?) AS loans`,
    args: [now],
  })
  return { readers: Number(rows[0].readers), activeLoans: Number(rows[0].loans) }
}

export interface ProvinceCount {
  province: string
  count: number
}

const toKey = (region: string) => region.trim().toLowerCase().replace(/\s+/g, ' ')

/** Dari yang paling sedikit. Daerah kiriman ditulis bebas, jadi yang tidak dikenali dihitung terpisah. */
export function countByProvince(regions: readonly string[]): { provinces: ProvinceCount[]; others: number } {
  const counts = new Map(BOOKS.map(({ province }) => [toKey(province), { province, count: 0 }]))
  let others = 0
  for (const region of regions) {
    const entry = counts.get(toKey(region))
    if (entry) entry.count += 1
    else others += 1
  }
  const provinces = [...counts.values()].sort(
    (a, b) => a.count - b.count || a.province.localeCompare(b.province, 'id'),
  )
  return { provinces, others }
}

/** Mengembalikan kiriman warga ke antrean. Koleksi awal dan entri yang belum terbit tidak tersentuh. */
export async function withdrawContribution(db: Client, id: string): Promise<boolean> {
  const result = await db.execute({
    sql: `UPDATE archives SET verification_status = 'pending', updated_at = ?
      WHERE id = ? AND verification_status = 'verified' AND contributor_name IS NOT NULL`,
    args: [new Date().toISOString(), id],
  })
  return result.rowsAffected === 1
}

export async function listAllArchives(db: Client): Promise<Archive[]> {
  const groups = await Promise.all((['pending', 'verified', 'rejected'] as const).map((status) => listArchives(db, status)))
  return groups.flat()
}

/** Id null berarti arsip baru. Slug lama dipertahankan supaya tautannya tetap berlaku. */
export async function saveArchive(db: Client, id: string | null, input: ArchiveInput): Promise<string> {
  const now = new Date().toISOString()
  const fields = {
    title: input.title,
    category: input.category,
    region: input.region,
    language: input.language,
    speech_lang: input.speechLang,
    script: input.script,
    summary: input.summary,
    content_local: input.contentLocal,
    content_id: input.contentId,
    source_name: input.sourceName,
    source_url: input.sourceUrl,
    recorded_year: input.recordedYear,
    license_type: input.licenseType,
    verification_status: input.verificationStatus,
    contributor_name: input.contributorName,
    curator_note: input.curatorNote,
    quiz: JSON.stringify(input.quiz),
    updated_at: now,
  }
  if (id) {
    await db.execute({
      sql: `UPDATE archives SET ${Object.keys(fields).map((column) => `${column} = ?`).join(', ')} WHERE id = ?`,
      args: [...Object.values(fields), id],
    })
    return id
  }
  const newId = randomUUID()
  const row = { id: newId, slug: `${slugify(input.title)}-${newId.slice(0, 6)}`, created_at: now, ...fields }
  await db.execute({
    sql: `INSERT INTO archives (${Object.keys(row).join(', ')}) VALUES (${Object.keys(row).map(() => '?').join(', ')})`,
    args: Object.values(row),
  })
  return newId
}

export async function removeArchive(db: Client, id: string): Promise<void> {
  await db.batch(
    [
      { sql: 'DELETE FROM recordings WHERE archive_id = ?', args: [id] },
      { sql: 'DELETE FROM archives WHERE id = ?', args: [id] },
      { sql: 'INSERT OR IGNORE INTO removed_seeds (id) VALUES (?)', args: [id] },
      deleteImage(`arsip/${id}`),
    ],
    'write',
  )
}

/** Rekaman null menghapus rekaman yang ada. */
export async function replaceRecording(db: Client, id: string, recording: Recording | null): Promise<void> {
  // Penanda waktu membuat peramban mengambil rekaman yang baru, bukan simpanannya.
  const url = recording ? `/api/rekaman/${id}?v=${Date.now()}` : null
  await db.batch(
    [
      { sql: 'DELETE FROM recordings WHERE archive_id = ?', args: [id] },
      ...(recording
        ? [
            {
              sql: 'INSERT INTO recordings (archive_id, mime, data) VALUES (?, ?, ?)',
              args: [id, recording.mime, recording.data],
            },
          ]
        : []),
      { sql: 'UPDATE archives SET audio_url = ? WHERE id = ?', args: [url, id] },
    ],
    'write',
  )
}
