import { findUrl } from '@/lib/text'
import type { Archive } from '@/lib/types'

export function Provenance({ archive }: { archive: Archive }) {
  // Kontributor boleh menempel tautan langsung di kolom sumber.
  const sourceUrl = archive.sourceUrl ?? findUrl(archive.sourceName)
  const rows = [
    ['Daerah', archive.region],
    ['Bahasa', archive.language],
    ['Tahun pencatatan', archive.recordedYear ?? 'Tidak diketahui pasti'],
    ['Lisensi', archive.licenseType],
    ...(archive.contributorName ? [['Kontributor', archive.contributorName]] : []),
  ]
  return (
    <section className="provenance" aria-labelledby="asal-usul">
      <h2 id="asal-usul">Asal-usul arsip</h2>
      <dl>
        <div>
          <dt>Sumber</dt>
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
      {archive.curatorNote && <p>Catatan kurator: {archive.curatorNote}</p>}
    </section>
  )
}
