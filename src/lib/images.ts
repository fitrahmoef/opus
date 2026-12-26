import { randomBytes } from 'node:crypto'
import type { Client, InStatement } from '@libsql/client'

export const MAX_IMAGE_BYTES = 2 * 1024 * 1024
/** Pemilik gambar, misalnya situs/logo, arsip/seed-angklung, atau peta/<id>. */
export type ImageOwner = `situs/${string}` | `arsip/${string}` | `buku/${string}` | `peta/${string}`
export type ImageVersions = Record<string, string>

export interface StoredImage {
  mime: string
  data: Uint8Array<ArrayBuffer>
}

const startsWith = (bytes: Uint8Array, signature: number[], offset = 0) =>
  signature.every((byte, index) => bytes[offset + index] === byte)

/** SVG sengaja tidak diterima karena bisa memuat skrip. */
export function detectImageMime(bytes: Uint8Array): string | null {
  if (startsWith(bytes, [0xff, 0xd8, 0xff])) return 'image/jpeg'
  if (startsWith(bytes, [0x89, 0x50, 0x4e, 0x47])) return 'image/png'
  if (startsWith(bytes, [0x52, 0x49, 0x46, 0x46]) && startsWith(bytes, [0x57, 0x45, 0x42, 0x50], 8)) return 'image/webp'
  return null
}

export function imageUrl(versions: ImageVersions, owner: ImageOwner): string | null {
  return versions[owner] ? `/api/gambar/${owner}?v=${versions[owner]}` : null
}

export async function listImageVersions(db: Client): Promise<ImageVersions> {
  const { rows } = await db.execute('SELECT owner, version FROM images')
  return Object.fromEntries(rows.map((row) => [String(row.owner), String(row.version)]))
}

export async function findImage(db: Client, owner: string): Promise<StoredImage | null> {
  const { rows } = await db.execute({ sql: 'SELECT mime, data FROM images WHERE owner = ?', args: [owner] })
  if (!rows[0]) return null
  return { mime: String(rows[0].mime), data: new Uint8Array(rows[0].data as ArrayBuffer) }
}

export async function saveImage(db: Client, owner: ImageOwner, image: StoredImage): Promise<void> {
  await db.execute({
    sql: `INSERT INTO images (owner, version, mime, data) VALUES (?, ?, ?, ?)
      ON CONFLICT (owner) DO UPDATE SET version = excluded.version, mime = excluded.mime, data = excluded.data`,
    args: [owner, randomBytes(6).toString('hex'), image.mime, image.data],
  })
}

export const deleteImage = (owner: ImageOwner): InStatement => ({
  sql: 'DELETE FROM images WHERE owner = ?',
  args: [owner],
})
