import { randomUUID } from 'node:crypto'
import type { Client } from '@libsql/client'
import { deleteImage } from '@/lib/images'
import { insert, update } from '@/lib/sql'
import type { MapAsset, MapAssetInput } from '@/lib/mapPlaces'

const optional = (value: unknown) => (value === null ? null : String(value))

export async function listMapAssets(db: Client): Promise<MapAsset[]> {
  const { rows } = await db.execute('SELECT * FROM map_assets ORDER BY created_at')
  return rows.map((row) => ({
    id: String(row.id),
    name: String(row.name),
    description: String(row.description),
    model: String(row.model) as MapAsset['model'],
    east: Number(row.east),
    north: Number(row.north),
    region: optional(row.region),
    archiveSlug: optional(row.archive_slug),
    sourceName: optional(row.source_name),
    sourceUrl: optional(row.source_url),
  }))
}

export async function saveMapAsset(db: Client, id: string | null, input: MapAssetInput): Promise<string> {
  if (id) {
    await db.execute(update('map_assets', id, { ...input }))
    return id
  }
  const newId = randomUUID()
  await db.execute(insert('map_assets', { ...input, id: newId, createdAt: new Date().toISOString() }))
  return newId
}

export async function removeMapAsset(db: Client, id: string): Promise<void> {
  await db.batch(
    [
      { sql: 'DELETE FROM map_assets WHERE id = ?', args: [id] },
      { sql: 'INSERT OR IGNORE INTO removed_seeds (id) VALUES (?)', args: [id] },
      deleteImage(`peta/${id}`),
    ],
    'write',
  )
}
