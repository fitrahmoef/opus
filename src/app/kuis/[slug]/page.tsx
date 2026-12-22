import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { cache } from 'react'
import { Quiz } from '@/components/Quiz'
import { findVerifiedArchive } from '@/lib/archives'
import { CATEGORY_CLASS } from '@/lib/category'
import { getDatabase } from '@/lib/db'

export const dynamic = 'force-dynamic'

interface PageProps {
  params: Promise<{ slug: string }>
}

const loadArchive = cache(async (slug: string) => findVerifiedArchive(await getDatabase(), slug))

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const archive = await loadArchive((await params).slug)
  return { title: archive ? `Kuis ${archive.title}` : 'Kuis tidak ada' }
}

export default async function QuizPage({ params }: PageProps) {
  const archive = await loadArchive((await params).slug)
  if (!archive) notFound()

  return (
    <div className={`narrow-page ${CATEGORY_CLASS[archive.category]}`}>
      <Link href={`/arsip/${archive.slug}`} className="back-link">
        Kembali ke arsip
      </Link>
      <h1>{archive.title}</h1>
      {archive.quiz.length > 0 ? (
        <Quiz
          slug={archive.slug}
          summary={archive.summary}
          contentLocal={archive.contentLocal}
          contentId={archive.contentId}
          questions={archive.quiz}
        />
      ) : (
        <p>Arsip ini belum punya kuis. Bacaannya tetap bisa dibuka.</p>
      )}
    </div>
  )
}
