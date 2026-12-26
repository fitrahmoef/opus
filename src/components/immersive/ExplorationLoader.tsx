'use client'

import dynamic from 'next/dynamic'
import type { StationTexts } from '@/components/immersive/Exploration'
import type { PlacedAsset } from '@/lib/mapPlaces'

// Three.js cukup besar, jadi hanya diunduh di halaman ini dan hanya di peramban.
const Exploration = dynamic(
  () => import('@/components/immersive/Exploration').then((module) => module.Exploration),
  { ssr: false, loading: () => <p className="stage-loading">Menyiapkan planet...</p> },
)

export function ExplorationLoader({ texts, assets }: { texts: StationTexts; assets: PlacedAsset[] }) {
  return <Exploration texts={texts} assets={assets} />
}
