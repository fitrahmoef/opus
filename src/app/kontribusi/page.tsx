import type { Metadata } from 'next'
import { ContributionForm } from '@/components/ContributionForm'
import { getText } from '@/lib/siteContent'

export const metadata: Metadata = {
  title: 'Kontribusi',
  description: 'Kirim cerita, ungkapan, kriya, atau tradisi daerahmu ke koleksi Opus.',
}

export default async function ContributionPage() {
  const t = await getText()
  return (
    <div className="narrow-page">
      <h1>{t('kontribusi.judul')}</h1>
      <p className="lead">
        {t('kontribusi.pengantar')}
      </p>
      <ContributionForm />
    </div>
  )
}
