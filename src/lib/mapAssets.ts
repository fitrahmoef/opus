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
    region: row.region === null ? null : String(row.region),
    archiveSlug: row.archive_slug === null ? null : String(row.archive_slug),
    sourceName: row.source_name === null ? null : String(row.source_name),
    sourceUrl: row.source_url === null ? null : String(row.source_url),
  }))
}

export async function saveMapAsset(db: Client, id: string | null, input: MapAssetInput): Promise<string> {
  const savedId = id ?? randomUUID()
  const { name, description, model, east, north, region, archiveSlug, sourceName, sourceUrl } = input
  await db.execute({
    sql: `INSERT INTO map_assets (id, name, description, model, east, north, region, archive_slug, source_name, source_url, created_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      ON CONFLICT (id) DO UPDATE SET name = excluded.name, description = excluded.description,
        model = excluded.model, east = excluded.east, north = excluded.north,
        region = excluded.region, archive_slug = excluded.archive_slug,
        source_name = excluded.source_name, source_url = excluded.source_url`,
    args: [
      savedId, name, description, model, east, north, region, archiveSlug, sourceName, sourceUrl,
      new Date().toISOString(),
    ],
  })
  return savedId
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
