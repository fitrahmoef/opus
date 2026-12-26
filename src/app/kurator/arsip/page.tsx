import type { Metadata } from 'next'
import Link from 'next/link'
import { listAllArchives } from '@/lib/curation'
import { STATUS_LABELS } from '@/lib/curatorForms'
import { requireCurator } from '@/lib/curatorSession'
import { getDatabase } from '@/lib/db'

export const metadata: Metadata = { title: 'Kelola arsip', robots: { index: false } }

export default async function ManageArchivesPage({ searchParams }: { searchParams: Promise<{ cari?: string }> }) {
  await requireCurator()
  const query = ((await searchParams).cari ?? '').trim()
  const archives = await listAllArchives(await getDatabase())
  const matches = archives.filter(({ title, region, language }) =>
    `${title} ${region} ${language}`.toLowerCase().includes(query.toLowerCase()),
  )

  return (
    <div className="narrow-page">
      <div className="curator-heading">
        <h1>{archives.length} arsip</h1>
        <Link className="button" href="/kurator/arsip/baru">
          Tambah arsip
        </Link>
      </div>
      <form className="curator-search">
        <label htmlFor="cari">Cari judul, daerah, atau bahasa</label>
        <div>
          <input id="cari" name="cari" type="search" defaultValue={query} />
          <button className="button button-outline">Cari</button>
        </div>
      </form>
      {matches.length === 0 && <p>Tidak ada arsip yang cocok dengan “{query}”.</p>}
      <ul className="curator-list">
        {matches.map(({ id, title, region, category, verificationStatus }) => (
          <li key={id}>
            <span>
              <Link href={`/kurator/arsip/${id}`}>{title}</Link>
              <small>
                {region}, {category.toLowerCase()}
              </small>
            </span>
            <span>{STATUS_LABELS[verificationStatus]}</span>
          </li>
        ))}
      </ul>
    </div>
  )
}
