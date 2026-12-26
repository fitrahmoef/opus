'use client'

import { useLogo } from '@/components/SiteContent'
import { MARK_COLORS, MARK_SIZE, TIGER_MARK } from '@/lib/tigerMark'

/** Kepala harimau Opus, atau logo pengganti dari kurator. Nama situs tetap ditulis di sebelahnya. */
export function TigerLogo({ className }: { className?: string }) {
  const logoUrl = useLogo()
  // Berkasnya sudah kecil dan disimpan di basis data, jadi tidak perlu lewat pengolah gambar Next.
  // eslint-disable-next-line @next/next/no-img-element
  if (logoUrl) return <img className={className} src={logoUrl} alt="" />
  return (
    <svg className={className} viewBox={`0 0 ${MARK_SIZE} ${MARK_SIZE}`} aria-hidden="true">
      {TIGER_MARK.map(({ color, path, isPaired }) => (
        <g key={path} fill={MARK_COLORS[color]}>
          <path d={path} />
          {isPaired && <path d={path} transform={`matrix(-1 0 0 1 ${MARK_SIZE} 0)`} />}
        </g>
      ))}
    </svg>
  )
}
