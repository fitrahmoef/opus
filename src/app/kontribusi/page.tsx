import type { Metadata } from 'next'
import { ContributionForm } from '@/components/ContributionForm'

export const metadata: Metadata = {
  title: 'Kontribusi',
  description: 'Kirim cerita, ungkapan, kriya, atau tradisi daerahmu ke koleksi Opus.',
}

export default function ContributionPage() {
  return (
    <div className="narrow-page">
      <h1>Tambahkan satu bilah</h1>
      <p className="lead">
        Kirim ungkapan, naskah, kriya, atau tradisi dari daerahmu. Kurator memeriksa sumber dan
        terjemahannya sebelum terbit di koleksi.
      </p>
      <ContributionForm />
    </div>
  )
}
