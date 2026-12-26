import type { Metadata } from 'next'
import { ExplorationLoader } from '@/components/immersive/ExplorationLoader'
import { STATIONS } from '@/immersive/stations'
import { listArchives } from '@/lib/archives'
import { getDatabase } from '@/lib/db'
import { findNarration } from '@/lib/narration'

export const dynamic = 'force-dynamic'
export const metadata: Metadata = {
  title: 'Jelajah planet Nusantara',
  description: 'Berjalan dan berlayar dari Sumatra sampai Papua, sentuh pamerannya, dan kumpulkan bilah lontar.',
}

export default async function ExplorationPage() {
  const archives = await listArchives(await getDatabase(), 'verified')
  const texts = Object.fromEntries(
    archives
      .filter((archive) => STATIONS.some((station) => station.slug === archive.slug))
      .map((archive) => {
        const { slug, title, summary, language, speechLang, contentLocal } = archive
        const files = findNarration(archive)?.local
        return [slug, { title, summary, language, speechLang, contentLocal, files }]
      }),
  )
  return <ExplorationLoader texts={texts} />
}
