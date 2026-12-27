import type { Metadata } from 'next'
import { ExplorationLoader } from '@/components/immersive/ExplorationLoader'
import { STATIONS } from '@/immersive/stations'
import { imageUrl } from '@/lib/images'
import { listMapAssets } from '@/lib/mapAssets'
import { findArrival } from '@/lib/mapPlaces'
import { loadSiteContent } from '@/lib/siteContent'
import { listArchives } from '@/lib/archives'
import { getDatabase } from '@/lib/db'
import { findNarration } from '@/lib/narration'

export const dynamic = 'force-dynamic'
export const metadata: Metadata = {
  title: 'Jelajah planet Nusantara',
  description: 'Berjalan dan berlayar dari Sumatra sampai Papua, sentuh pamerannya, dan kumpulkan bilah lontar.',
}

interface PageProps {
  searchParams: Promise<{ tuju?: string | string[] }>
}

export default async function ExplorationPage({ searchParams }: PageProps) {
  const target = String((await searchParams).tuju ?? '')
  const db = await getDatabase()
  const [archives, assets, { images }] = await Promise.all([
    listArchives(db, 'verified'),
    listMapAssets(db),
    loadSiteContent(),
  ])
  const publishedSlugs = new Set(archives.map(({ slug }) => slug))
  const placedAssets = assets.map((asset) => ({
    ...asset,
    // Arsip terkait bisa saja sudah ditarik dari katalog.
    archiveSlug: asset.archiveSlug && publishedSlugs.has(asset.archiveSlug) ? asset.archiveSlug : null,
    image: imageUrl(images, `peta/${asset.id}`),
  }))
  const texts = Object.fromEntries(
    archives
      .filter((archive) => STATIONS.some((station) => station.slug === archive.slug))
      .map((archive) => {
        const { slug, title, region, summary, language, speechLang, contentLocal } = archive
        const files = findNarration(archive)?.local
        return [slug, { title, region, summary, language, speechLang, contentLocal, files }]
      }),
  )
  return (
    <ExplorationLoader
      key={target}
      texts={texts}
      assets={placedAssets}
      arrival={findArrival(target, placedAssets)}
    />
  )
}
