import { mkdirSync } from 'node:fs'
import path from 'node:path'
import { createClient, type Client } from '@libsql/client'
import { REPLACED_DESCRIPTIONS, REPLACED_SOURCES, SEED_MAP_ASSETS } from '@/data/mapAssets'
import { SEED_ARCHIVES } from '@/data/seed'

const SCHEMA = [
  `CREATE TABLE IF NOT EXISTS archives (
    id TEXT PRIMARY KEY,
    slug TEXT NOT NULL UNIQUE,
    title TEXT NOT NULL,
    category TEXT NOT NULL,
    region TEXT NOT NULL,
    language TEXT NOT NULL,
    speech_lang TEXT NOT NULL,
    script TEXT,
    summary TEXT NOT NULL,
    content_local TEXT NOT NULL,
    content_id TEXT NOT NULL,
    audio_url TEXT,
    source_name TEXT NOT NULL,
    source_url TEXT,
    recorded_year INTEGER,
    license_type TEXT NOT NULL,
    verification_status TEXT NOT NULL DEFAULT 'pending'
      CHECK (verification_status IN ('pending', 'verified', 'rejected')),
    contributor_name TEXT,
    curator_note TEXT,
    quiz TEXT NOT NULL DEFAULT '[]',
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL
  )`,
  `CREATE INDEX IF NOT EXISTS archives_by_status
    ON archives (verification_status, created_at)`,
  `CREATE TABLE IF NOT EXISTS recordings (
    archive_id TEXT PRIMARY KEY REFERENCES archives (id) ON DELETE CASCADE,
    mime TEXT NOT NULL,
    data BLOB NOT NULL
  )`,
  `CREATE TABLE IF NOT EXISTS readers (
    id TEXT PRIMARY KEY,
    username TEXT UNIQUE,
    google_id TEXT UNIQUE,
    display_name TEXT NOT NULL,
    password_hash TEXT,
    created_at TEXT NOT NULL
  )`,
  `CREATE TABLE IF NOT EXISTS login_failures (
    username TEXT PRIMARY KEY,
    failures INTEGER NOT NULL,
    expires_at INTEGER NOT NULL
  )`,
  `CREATE TABLE IF NOT EXISTS loans (
    reader_id TEXT NOT NULL REFERENCES readers (id) ON DELETE CASCADE,
    book_slug TEXT NOT NULL,
    due_at INTEGER NOT NULL,
    PRIMARY KEY (reader_id, book_slug)
  )`,
  `CREATE TABLE IF NOT EXISTS curators (
    id TEXT PRIMARY KEY,
    username TEXT NOT NULL UNIQUE,
    password_hash TEXT NOT NULL,
    created_at TEXT NOT NULL
  )`,
  // Arsip bawaan yang dihapus kurator dicatat, supaya tidak ditanam lagi saat server menyala.
  `CREATE TABLE IF NOT EXISTS removed_seeds (id TEXT PRIMARY KEY)`,
  `CREATE TABLE IF NOT EXISTS book_edits (
    slug TEXT PRIMARY KEY,
    data TEXT,
    created_at TEXT NOT NULL
  )`,
  `CREATE TABLE IF NOT EXISTS site_settings (
    key TEXT PRIMARY KEY,
    value TEXT NOT NULL
  )`,
  `CREATE TABLE IF NOT EXISTS images (
    owner TEXT PRIMARY KEY,
    version TEXT NOT NULL,
    mime TEXT NOT NULL,
    data BLOB NOT NULL
  )`,
  `CREATE TABLE IF NOT EXISTS map_assets (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    description TEXT NOT NULL,
    model TEXT NOT NULL,
    east REAL NOT NULL,
    north REAL NOT NULL,
    region TEXT,
    archive_slug TEXT,
    source_name TEXT,
    source_url TEXT,
    created_at TEXT NOT NULL
  )`,
  `CREATE TABLE IF NOT EXISTS ask_usage (
    id TEXT PRIMARY KEY,
    uses INTEGER NOT NULL,
    expires_at INTEGER NOT NULL
  )`,
]

/** Nama TURSO_ diisi otomatis oleh integrasi Turso di Vercel. */
export function resolveDatabase(): { url: string; authToken?: string } {
  const { DATABASE_URL, DATABASE_AUTH_TOKEN, TURSO_DATABASE_URL, TURSO_AUTH_TOKEN } = process.env
  if (DATABASE_URL) return { url: DATABASE_URL, authToken: DATABASE_AUTH_TOKEN || undefined }
  if (TURSO_DATABASE_URL) return { url: TURSO_DATABASE_URL, authToken: TURSO_AUTH_TOKEN || undefined }

  // Sistem berkas Vercel hanya bisa ditulis di /tmp dan isinya sementara.
  const directory = process.env.VERCEL ? '/tmp' : path.join(process.cwd(), 'data')
  mkdirSync(directory, { recursive: true })
  return { url: `file:${path.join(directory, 'opus.db').replaceAll('\\', '/')}` }
}

/** Basis data yang dibuat sebelum kolom ini ada ikut ditambahi. */
async function addMissingColumn(client: Client, table: string, column: string, type: string) {
  const { rows } = await client.execute(`PRAGMA table_info(${table})`)
  if (!rows.some(({ name }) => name === column)) await client.execute(`ALTER TABLE ${table} ADD COLUMN ${column} ${type}`)
}

export async function prepareDatabase(client: Client): Promise<Client> {
  await client.batch(SCHEMA, 'write')
  await addMissingColumn(client, 'map_assets', 'region', 'TEXT')
  await addMissingColumn(client, 'map_assets', 'source_name', 'TEXT')
  await addMissingColumn(client, 'map_assets', 'source_url', 'TEXT')

  // Selisih satu detik menjaga urutan koleksi awal tetap sama dengan berkas seed.
  const baseTime = Date.UTC(2026, 11, 1)
  await client.batch(
    SEED_ARCHIVES.map((entry, index) => {
      const createdAt = new Date(baseTime - index * 1000).toISOString()
      return {
        sql: `INSERT OR IGNORE INTO archives (
          id, slug, title, category, region, language, speech_lang, script, summary,
          content_local, content_id, source_name, source_url, recorded_year, license_type,
          verification_status, quiz, created_at, updated_at
        ) SELECT ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'verified', ?, ?, ?
        WHERE NOT EXISTS (SELECT 1 FROM removed_seeds WHERE id = ?)`,
        args: [
          `seed-${entry.slug}`,
          entry.slug,
          entry.title,
          entry.category,
          entry.region,
          entry.language,
          entry.speechLang,
          entry.script,
          entry.summary,
          entry.contentLocal,
          entry.contentId,
          entry.sourceName,
          entry.sourceUrl,
          entry.recordedYear,
          entry.licenseType,
          JSON.stringify(entry.quiz),
          createdAt,
          createdAt,
          `seed-${entry.slug}`,
        ],
      }
    }),
    'write',
  )

  // Basis data lama menyimpan beberapa arsip awal tanpa tautan sumber.
  await client.batch(
    SEED_ARCHIVES.map(({ slug, sourceName, sourceUrl }) => ({
      sql: 'UPDATE archives SET source_name = ?, source_url = ? WHERE id = ? AND source_url IS NULL AND updated_at = created_at',
      args: [sourceName, sourceUrl, `seed-${slug}`],
    })),
    'write',
  )
  // Tautan UNESCO untuk Reog sempat memakai nomor yang salah.
  await client.execute(
    "UPDATE archives SET source_url = replace(source_url, 'art-02172', 'art-01969') WHERE id = 'seed-reog-ponorogo'",
  )
  await client.batch(
    SEED_MAP_ASSETS.map(({ slug, name, description, model, east, north, region, archiveSlug, sourceName, sourceUrl }, index) => ({
      sql: `INSERT OR IGNORE INTO map_assets (id, name, description, model, east, north, region, archive_slug, source_name, source_url, created_at)
        SELECT ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ? WHERE NOT EXISTS (SELECT 1 FROM removed_seeds WHERE id = ?)`,
      args: [
        `peta-${slug}`,
        name,
        description,
        model,
        east,
        north,
        region,
        archiveSlug,
        sourceName,
        sourceUrl,
        new Date(baseTime + index * 1000).toISOString(),
        `peta-${slug}`,
      ],
    })),
    'write',
  )
  // Hanya keterangan bawaan yang diganti. Tulisan kurator dibiarkan.
  await client.batch(
    SEED_MAP_ASSETS.map(({ slug, description, sourceName, sourceUrl }) => ({
      sql: `UPDATE map_assets SET description = ?, source_name = ?, source_url = ?
        WHERE id = ? AND source_url IS NULL AND description IN (?, ?)`,
      args: [description, sourceName, sourceUrl, `peta-${slug}`, description, REPLACED_DESCRIPTIONS[slug] ?? description],
    })),
    'write',
  )
  await client.batch(
    SEED_MAP_ASSETS.filter(({ slug }) => slug in REPLACED_SOURCES).map(({ slug, sourceName, sourceUrl }) => ({
      sql: 'UPDATE map_assets SET source_name = ?, source_url = ? WHERE id = ? AND source_url = ?',
      args: [sourceName, sourceUrl, `peta-${slug}`, REPLACED_SOURCES[slug]],
    })),
    'write',
  )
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
