import type { Metadata } from 'next'
import { LinkedText } from '@/components/LinkedText'
import { LOAN_DAYS } from '@/lib/loans'
import { getText } from '@/lib/siteContent'

export const metadata: Metadata = {
  title: 'Privasi',
  description: 'Data yang disimpan Opus saat kamu masuk, meminjam buku, atau mengirim arsip.',
}

export default async function PrivacyPage() {
  const t = await getText()
  return (
    <div className="narrow-page privacy-page">
      <h1>{t('privasi.judul')}</h1>
      <LinkedText content={t('privasi.isi', { hari: LOAN_DAYS })} />
    </div>
  )
}
