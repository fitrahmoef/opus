'use client'

import { useText } from '@/components/SiteContent'

export function VerifiedBadge() {
  const t = useText()
  return (
    <span className="verified">
      <svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true">
        <path d="M2.5 8.5 6.5 12.5 13.5 4" fill="none" stroke="currentColor" strokeWidth="2.4" />
      </svg>
      {t('umum.lencana')}
    </span>
  )
}
