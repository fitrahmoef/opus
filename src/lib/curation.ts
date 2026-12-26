import type { Client } from '@libsql/client'
import { BOOKS } from '@/data/books'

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
