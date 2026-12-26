import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { cache } from 'react'
import { Angklung } from '@/components/Angklung'
import { Provenance } from '@/components/Provenance'
import { Reader } from '@/components/Reader'
import { SaveButton } from '@/components/SaveButton'
import { VerifiedBadge } from '@/components/VerifiedBadge'
import { findVerifiedArchive } from '@/lib/archives'
import { CATEGORY_CLASS } from '@/lib/category'
import { getDatabase } from '@/lib/db'
import { findNarration } from '@/lib/narration'

export const dynamic = 'force-dynamic'

interface PageProps {
  params: Promise<{ slug: string }>
}

const loadArchive = cache(async (slug: string) => findVerifiedArchive(await getDatabase(), slug))

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const archive = await loadArchive((await params).slug)
  return archive ? { title: archive.title, description: archive.summary } : { title: 'Arsip tidak ada' }
}

export default async function ArchivePage({ params }: PageProps) {
  const archive = await loadArchive((await params).slug)
  if (!archive) notFound()

  return (
    <article className={CATEGORY_CLASS[archive.category]}>
      <header className="archive-header">
        <div className="archive-heading">
          <Link href="/" className="back-link">
            Kembali ke koleksi
          </Link>
          <h1>{archive.title}</h1>
          <p>{archive.summary}</p>
          <VerifiedBadge />
        </div>
        {archive.script && (
          <p className="archive-script" aria-hidden="true">
            {archive.script}
          </p>
        )}
      </header>
      <div className="motif-band" aria-hidden="true" />

      <div className="archive-body">
        <div className="archive-main">
          <Reader
            contentLocal={archive.contentLocal}
            contentId={archive.contentId}
            language={archive.language}
            speechLang={archive.speechLang}
            audioUrl={archive.audioUrl}
            narration={findNarration(archive)}
          />
          {archive.slug === 'angklung' && <Angklung />}
        </div>

        <aside className="archive-side">
          <Provenance archive={archive} />
          <div className="side-actions">
            {archive.quiz.length > 0 && (
              <Link className="button" href={`/kuis/${archive.slug}`}>
                Ikuti kuis
              </Link>
            )}
            <SaveButton slug={archive.slug} />
          </div>
        </aside>
      </div>
    </article>
  )
}
