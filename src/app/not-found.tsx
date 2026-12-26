import Link from 'next/link'
import { getText } from '@/lib/siteContent'

export default async function NotFound() {
  const t = await getText()
  return (
    <div className="narrow-page">
      <h1>{t('umum.tidakAdaJudul')}</h1>
      <p className="lead">{t('umum.tidakAdaIsi')}</p>
      <Link className="button" href="/">
        {t('umum.lihatKoleksi')}
      </Link>
    </div>
  )
}
