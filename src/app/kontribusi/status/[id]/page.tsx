import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { findArchiveById } from '@/lib/archives'
import { getDatabase } from '@/lib/db'
import type { VerificationStatus } from '@/lib/types'

export const dynamic = 'force-dynamic'
export const metadata: Metadata = { title: 'Status kontribusi', robots: { index: false } }

const STATUS_TEXT: Record<VerificationStatus, { heading: string; detail: string }> = {
  pending: {
    heading: 'Menunggu pemeriksaan kurator',
    detail: 'Simpan alamat halaman ini untuk melihat hasilnya nanti.',
  },
  verified: {
    heading: 'Sudah terbit di koleksi',
    detail: 'Terima kasih. Arsipmu sekarang bisa dibaca semua orang.',
  },
  rejected: {
    heading: 'Belum bisa diterbitkan',
    detail: 'Baca catatan kurator, perbaiki, lalu kirim sebagai kontribusi baru.',
  },
}

export default async function ContributionStatusPage({ params }: { params: Promise<{ id: string }> }) {
  const archive = await findArchiveById(await getDatabase(), (await params).id)
  if (!archive?.contributorName) notFound()

  const { heading, detail } = STATUS_TEXT[archive.verificationStatus]
  return (
    <div className="narrow-page">
      <h1>{heading}</h1>
      <p className="lead">
        <strong>{archive.title}</strong> dikirim oleh {archive.contributorName}. {detail}
      </p>
      {archive.curatorNote && <p className="notice">Catatan kurator: {archive.curatorNote}</p>}
      <div className="actions">
        {archive.verificationStatus === 'verified' ? (
          <Link className="button" href={`/arsip/${archive.slug}`}>
            Baca arsip
          </Link>
        ) : (
          <Link className="button" href="/">
            Lihat koleksi
          </Link>
        )}
        <Link className="button button-outline" href="/kontribusi">
          Kirim yang lain
        </Link>
      </div>
    </div>
  )
}
