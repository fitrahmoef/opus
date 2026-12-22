import type { Metadata } from 'next'
import Link from 'next/link'
import { logout } from '@/app/kurator/actions'
import { LoginForm } from '@/components/LoginForm'
import { ReviewCard } from '@/components/ReviewCard'
import { listArchives } from '@/lib/archives'
import { getDatabase } from '@/lib/db'
import { isCurator, isCuratorConfigured } from '@/lib/session'
import type { Archive } from '@/lib/types'

export const dynamic = 'force-dynamic'
export const metadata: Metadata = { title: 'Kurator', robots: { index: false } }

export default async function CuratorPage() {
  if (!isCuratorConfigured()) {
    return (
      <div className="narrow-page">
        <h1>Panel kurator belum aktif</h1>
        <p className="lead">
          Isi CURATOR_PASSCODE dan SESSION_SECRET (minimal 32 karakter) di berkas .env.local, lalu
          jalankan ulang server.
        </p>
      </div>
    )
  }

  if (!(await isCurator())) {
    return (
      <div className="narrow-page">
        <h1>Masuk sebagai kurator</h1>
        <LoginForm />
      </div>
    )
  }

  const db = await getDatabase()
  const [pending, verified, rejected] = await Promise.all([
    listArchives(db, 'pending'),
    listArchives(db, 'verified'),
    listArchives(db, 'rejected'),
  ])

  return (
    <div className="narrow-page">
      <div className="curator-heading">
        <h1>{pending.length > 0 ? `${pending.length} kontribusi menunggu` : 'Antrean kosong'}</h1>
        <form action={logout}>
          <button className="button button-outline">Keluar</button>
        </form>
      </div>
      {pending.length === 0 && (
        <p className="lead">
          Kontribusi baru akan muncul di sini. <Link href="/kontribusi">Buka formulir kontribusi</Link>
        </p>
      )}
      {pending.map((archive) => (
        <ReviewCard key={archive.id} archive={archive} />
      ))}

      <DecidedList title="Kontribusi yang terbit" archives={verified.filter((item) => item.contributorName)} />
      <DecidedList title="Ditolak" archives={rejected} />
    </div>
  )
}

function DecidedList({ title, archives }: { title: string; archives: Archive[] }) {
  if (archives.length === 0) return null
  return (
    <section className="decided">
      <h2>{title}</h2>
      <ul>
        {archives.map((archive) => (
          <li key={archive.id}>
            <Link href={`/kontribusi/status/${archive.id}`}>{archive.title}</Link> dari{' '}
            {archive.contributorName}
          </li>
        ))}
      </ul>
    </section>
  )
}
