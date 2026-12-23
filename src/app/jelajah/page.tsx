import type { Metadata } from 'next'
import { ExplorationLoader } from '@/components/immersive/ExplorationLoader'
import { STATIONS } from '@/immersive/stations'
import { listArchives } from '@/lib/archives'
import { getDatabase } from '@/lib/db'

export const dynamic = 'force-dynamic'
export const metadata: Metadata = {
  title: 'Jelajah planet Nusantara',
  description: 'Berjalan dan berlayar ke tujuh pulau, sentuh pamerannya, dan kumpulkan bilah lontar.',
}

export default async function ExplorationPage() {
  const archives = await listArchives(await getDatabase(), 'verified')
  const texts = Object.fromEntries(
    archives
      .filter((archive) => STATIONS.some((station) => station.slug === archive.slug))
      .map(({ slug, title, summary, language, speechLang, contentLocal }) => [
        slug,
        { title, summary, language, speechLang, contentLocal },
      ]),
  )
  return <ExplorationLoader texts={texts} />
}
