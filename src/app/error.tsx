'use client'

import { useEffect } from 'react'
import { useText } from '@/components/SiteContent'

export default function ErrorPage({ error, reset }: { error: Error; reset: () => void }) {
  const t = useText()
  useEffect(() => console.error(error), [error])
  return (
    <div className="narrow-page">
      <h1>{t('umum.gagalJudul')}</h1>
      <p className="lead">{t('umum.gagalIsi')}</p>
      <button type="button" className="button" onClick={reset}>
        {t('umum.muatUlang')}
      </button>
    </div>
  )
}
