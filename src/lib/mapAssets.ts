import { randomUUID } from 'node:crypto'
import type { Client } from '@libsql/client'
import { deleteImage } from '@/lib/images'
import type { MapAsset, MapAssetInput } from '@/lib/mapPlaces'

export async function listMapAssets(db: Client): Promise<MapAsset[]> {
  const { rows } = await db.execute('SELECT * FROM map_assets ORDER BY created_at')
  return rows.map((row) => ({
    id: String(row.id),
    name: String(row.name),
    description: String(row.description),
    model: String(row.model) as MapAsset['model'],
    east: Number(row.east),
    north: Number(row.north),
    archiveSlug: row.archive_slug === null ? null : String(row.archive_slug),
  }))
}

export async function saveMapAsset(db: Client, id: string | null, input: MapAssetInput): Promise<string> {
  const savedId = id ?? randomUUID()
  const { name, description, model, east, north, archiveSlug } = input
  await db.execute({
    sql: `INSERT INTO map_assets (id, name, description, model, east, north, archive_slug, created_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
      ON CONFLICT (id) DO UPDATE SET name = excluded.name, description = excluded.description,
        model = excluded.model, east = excluded.east, north = excluded.north, archive_slug = excluded.archive_slug`,
    args: [savedId, name, description, model, east, north, archiveSlug, new Date().toISOString()],
  })
  return savedId
}

export async function removeMapAsset(db: Client, id: string): Promise<void> {
  await db.batch([{ sql: 'DELETE FROM map_assets WHERE id = ?', args: [id] }, deleteImage(`peta/${id}`)], 'write')
}
