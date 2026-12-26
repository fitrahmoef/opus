import { mkdirSync } from 'node:fs'
import path from 'node:path'
import { createClient, type Client } from '@libsql/client'
import { REPLACED_DESCRIPTIONS, REPLACED_SOURCES, SEED_MAP_ASSETS } from '@/data/mapAssets'
import { SEED_ARCHIVES } from '@/data/seed'
import { SCHEMA } from '@/lib/schema'
import { insertSeed } from '@/lib/sql'

// Nama TURSO_ diisi otomatis oleh integrasi Turso di Vercel.
export function resolveDatabase(): { url: string; authToken?: string } {
  const { DATABASE_URL, DATABASE_AUTH_TOKEN, TURSO_DATABASE_URL, TURSO_AUTH_TOKEN } = process.env
  if (DATABASE_URL) return { url: DATABASE_URL, authToken: DATABASE_AUTH_TOKEN || undefined }
  if (TURSO_DATABASE_URL) return { url: TURSO_DATABASE_URL, authToken: TURSO_AUTH_TOKEN || undefined }

  // Sistem berkas Vercel hanya bisa ditulis di /tmp dan isinya sementara.
  const directory = process.env.VERCEL ? '/tmp' : path.join(process.cwd(), 'data')
  mkdirSync(directory, { recursive: true })
  return { url: `file:${path.join(directory, 'opus.db').replaceAll('\\', '/')}` }
}

async function addMissingColumn(client: Client, table: string, column: string) {
  const { rows } = await client.execute(`PRAGMA table_info(${table})`)
  if (!rows.some(({ name }) => name === column)) await client.execute(`ALTER TABLE ${table} ADD COLUMN ${column} TEXT`)
}

// Selisih satu detik menjaga urutannya tetap sama dengan berkas seed.
const seedTime = (seconds: number) => new Date(Date.UTC(2026, 11, 1) + seconds * 1000).toISOString()

async function plantSeeds(client: Client) {
  await client.batch(
    [
      ...SEED_ARCHIVES.map((entry, index) =>
        insertSeed('archives', `seed-${entry.slug}`, {
          ...entry,
          quiz: JSON.stringify(entry.quiz),
          verificationStatus: 'verified',
          createdAt: seedTime(-index),
          updatedAt: seedTime(-index),
        }),
      ),
      ...SEED_MAP_ASSETS.map(({ slug, ...asset }, index) =>
        insertSeed('map_assets', `peta-${slug}`, { ...asset, createdAt: seedTime(index) }),
      ),
    ],
    'write',
  )
}

// Memperbaiki data awal yang sudah telanjur tersimpan. Suntingan kurator tidak disentuh.
async function repairSeeds(client: Client) {
  await client.batch(
    [
      ...SEED_ARCHIVES.map(({ slug, sourceName, sourceUrl }) => ({
        sql: 'UPDATE archives SET source_name = ?, source_url = ? WHERE id = ? AND source_url IS NULL AND updated_at = created_at',
        args: [sourceName, sourceUrl, `seed-${slug}`],
      })),
      "UPDATE archives SET source_url = replace(source_url, 'art-02172', 'art-01969') WHERE id = 'seed-reog-ponorogo'",
      ...SEED_MAP_ASSETS.flatMap(({ slug, description, sourceName, sourceUrl }) => [
        {
          sql: `UPDATE map_assets SET description = ?, source_name = ?, source_url = ?
            WHERE id = ? AND source_url IS NULL AND description IN (?, ?)`,
          args: [description, sourceName, sourceUrl, `peta-${slug}`, description, REPLACED_DESCRIPTIONS[slug] ?? description],
        },
        {
          sql: 'UPDATE map_assets SET source_name = ?, source_url = ? WHERE id = ? AND source_url = ?',
          args: [sourceName, sourceUrl, `peta-${slug}`, REPLACED_SOURCES[slug] ?? sourceUrl],
        },
      ]),
    ],
    'write',
  )
}

export async function prepareDatabase(client: Client): Promise<Client> {
  await client.batch(SCHEMA, 'write')
  for (const column of ['region', 'source_name', 'source_url']) await addMissingColumn(client, 'map_assets', column)
  await plantSeeds(client)
  await repairSeeds(client)
  return client
}

let connection: Promise<Client> | null = null

export function getDatabase(): Promise<Client> {
  connection ??= prepareDatabase(createClient(resolveDatabase())).catch((error: unknown) => {
    // Permintaan berikutnya boleh mencoba lagi, tidak terjebak pada koneksi gagal.
    connection = null
    throw error
  })
  return connection
}
