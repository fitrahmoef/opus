'use client'

import dynamic from 'next/dynamic'
import type { LibraryHallProps } from '@/components/immersive/LibraryHall'

const LibraryHall = dynamic(
  () => import('@/components/immersive/LibraryHall').then((module) => module.LibraryHall),
  {
    ssr: false,
    loading: () => (
      <div className="stage library-stage">
        <p className="stage-loading">Menata buku di rak...</p>
      </div>
    ),
  },
)

export function LibraryLoader(props: LibraryHallProps) {
  return <LibraryHall {...props} />
}
