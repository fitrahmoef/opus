'use client'

import { useText } from '@/components/SiteContent'
import { findUrl } from '@/lib/text'
import type { Archive } from '@/lib/types'

export function Provenance({ archive }: { archive: Archive }) {
  const t = useText()
  // Kontributor boleh menempel tautan langsung di kolom sumber.
  const sourceUrl = archive.sourceUrl ?? findUrl(archive.sourceName)
  const rows = [
    [t('arsip.daerah'), archive.region],
    [t('arsip.bahasa'), archive.language],
    [t('arsip.tahun'), archive.recordedYear ?? t('arsip.tahunKosong')],
    [t('arsip.lisensi'), archive.licenseType],
    ...(archive.contributorName ? [[t('arsip.kontributor'), archive.contributorName]] : []),
  ]
  return (
    <section className="provenance" aria-labelledby="asal-usul">
      <h2 id="asal-usul">{t('arsip.asalUsul')}</h2>
      <dl>
        <div>
          <dt>{t('arsip.sumber')}</dt>
          <dd>
            {sourceUrl ? (
              <a href={sourceUrl} target="_blank" rel="noreferrer">
                {archive.sourceName}
              </a>
            ) : (
              archive.sourceName
            )}
          </dd>
        </div>
        {rows.map(([label, value]) => (
          <div key={label}>
            <dt>{label}</dt>
            <dd>{value}</dd>
          </div>
        ))}
      </dl>
      {archive.curatorNote && <p>{t('arsip.catatan')}: {archive.curatorNote}</p>}
    </section>
  )
}
