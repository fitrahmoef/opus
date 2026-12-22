import { randomUUID } from 'node:crypto'
import { Catalog } from '@/components/Catalog'
import { listArchives, toSummary } from '@/lib/archives'
import { getDatabase } from '@/lib/db'

export const dynamic = 'force-dynamic'

export default async function CatalogPage() {
  const archives = await listArchives(await getDatabase(), 'verified')
  // Kunci baru di setiap navigasi membuat filter dibaca ulang dari URL.
  return <Catalog key={randomUUID()} archives={archives.map(toSummary)} />
}
