import type { Metadata } from 'next'
import Link from 'next/link'
import { logout, withdraw } from '@/app/kurator/actions'
import { LoginForm } from '@/components/LoginForm'
import { ReviewCard } from '@/components/ReviewCard'
import { listArchives } from '@/lib/archives'
import { countActivity, countByProvince } from '@/lib/curation'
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
  const [pending, verified, rejected, activity] = await Promise.all([
    listArchives(db, 'pending'),
    listArchives(db, 'verified'),
    listArchives(db, 'rejected'),
    countActivity(db),
  ])
  const published = verified.filter(({ contributorName }) => contributorName)

  return (
    <div className="narrow-page">
      <div className="curator-heading">
        <h1>{pending.length > 0 ? `${pending.length} kontribusi menunggu` : 'Antrean kosong'}</h1>
        <form action={logout}>
          <button className="button button-outline">Keluar</button>
        </form>
      </div>
      <dl className="curator-figures">
        <Figure label="Arsip terbit" value={verified.length} />
        <Figure label="Dari warga" value={published.length} />
        <Figure label="Ditolak" value={rejected.length} />
        <Figure label="Akun pembaca" value={activity.readers} />
        <Figure label="Buku dipinjam" value={activity.activeLoans} />
      </dl>
      {pending.length === 0 && (
        <p className="lead">
          Kontribusi baru akan muncul di sini. <Link href="/kontribusi">Buka formulir kontribusi</Link>
        </p>
      )}
      {pending.map((archive) => (
        <ReviewCard key={archive.id} archive={archive} />
      ))}

      <DecidedList title="Kontribusi yang terbit" archives={published} canWithdraw />
      <DecidedList title="Ditolak" archives={rejected} />
      <ProvinceSpread regions={verified.map(({ region }) => region)} />
    </div>
  )
}

function Figure({ label, value }: { label: string; value: number }) {
  return (
    <div>
      <dt>{label}</dt>
      <dd>{value}</dd>
    </div>
  )
}

function ProvinceSpread({ regions }: { regions: string[] }) {
  const { provinces, others } = countByProvince(regions)
  const lowest = provinces[0].count
  const highest = Math.max(1, ...provinces.map(({ count }) => count))
  const fewest = provinces.filter(({ count }) => count === lowest).length
  return (
    <section className="decided">
      <h2>Sebaran koleksi</h2>
      <p>
        {fewest} dari {provinces.length} provinsi {lowest === 0 ? 'belum punya arsip' : `baru punya ${lowest} arsip`}.
        Urutannya dari yang paling sedikit.
        {others > 0 && ` ${others} arsip memakai nama daerah di luar daftar provinsi.`}
      </p>
      <ol className="province-spread">
        {provinces.map(({ province, count }) => (
          <li key={province}>
            <span>{province}</span>
            <span className="province-bar" style={{ width: `${(count / highest) * 100}%` }} aria-hidden="true" />
            <span>{count}</span>
          </li>
        ))}
      </ol>
    </section>
  )
}

interface DecidedListProps {
  title: string
  archives: Archive[]
  canWithdraw?: boolean
}

function DecidedList({ title, archives, canWithdraw = false }: DecidedListProps) {
  if (archives.length === 0) return null
  return (
    <section className="decided">
      <h2>{title}</h2>
      {canWithdraw && <p>Arsip yang ditarik hilang dari katalog dan kembali ke antrean untuk diperiksa lagi.</p>}
      <ul>
        {archives.map((archive) => (
          <li key={archive.id}>
            <span>
              <Link href={`/kontribusi/status/${archive.id}`}>{archive.title}</Link> dari {archive.contributorName}
            </span>
            {canWithdraw && (
              <form action={withdraw}>
                <input type="hidden" name="id" value={archive.id} />
                <button className="button button-outline" aria-label={`Tarik ${archive.title} dari katalog`}>
                  Tarik dari katalog
                </button>
              </form>
            )}
          </li>
        ))}
      </ul>
    </section>
  )
}
