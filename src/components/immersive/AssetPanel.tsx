'use client'

import Link from 'next/link'
import { useText } from '@/components/SiteContent'
import type { PlacedAsset } from '@/lib/mapPlaces'

/** Keterangan aset budaya di planet. */
export function AssetPanel({ asset }: { asset: PlacedAsset }) {
  const t = useText()
  return (
    <div className="stage-panel">
      <h1>{asset.name}</h1>
      {asset.region && <p className="stage-region">{asset.region}</p>}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      {asset.image && <img className="stage-photo" src={asset.image} alt={asset.name} />}
      <p>{asset.description}</p>
      {asset.sourceName && asset.sourceUrl && (
        <p className="stage-source">
          {t('arsip.sumber')}:{' '}
          <a href={asset.sourceUrl} target="_blank" rel="noreferrer">
            {asset.sourceName}
          </a>
        </p>
      )}
      {asset.archiveSlug && (
        <div className="actions">
          <Link className="button" href={`/arsip/${asset.archiveSlug}`}>
            {t('jelajah.bacaArsip')}
          </Link>
        </div>
      )}
    </div>
  )
}
