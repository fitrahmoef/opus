import type { Metadata, Viewport } from 'next'
import {
  Grenze,
  Noto_Sans_Buginese,
  Noto_Sans_Javanese,
  Noto_Sans_Rejang,
  Plus_Jakarta_Sans,
} from 'next/font/google'
import { AskTiger } from '@/components/AskTiger'
import { ProgressProvider } from '@/components/Progress'
import { SiteContentProvider } from '@/components/SiteContent'
import { SiteFooter } from '@/components/SiteFooter'
import { SiteHeader } from '@/components/SiteHeader'
import { getDatabase } from '@/lib/db'
import { imageUrl } from '@/lib/images'
import { loadProgress } from '@/lib/progress'
import { getReader } from '@/lib/readerSession'
import { loadSiteContent, toCssVariables } from '@/lib/siteContent'
import '@/styles/base.css'
import '@/styles/catalog.css'
import '@/styles/reader.css'
import '@/styles/forms.css'
import '@/styles/stage.css'
import '@/styles/library.css'
import '@/styles/ask.css'

const display = Grenze({ subsets: ['latin', 'latin-ext'], weight: ['500', '600'], variable: '--font-display' })
const body = Plus_Jakarta_Sans({ subsets: ['latin', 'latin-ext'], variable: '--font-body' })
const javanese = Noto_Sans_Javanese({ subsets: ['javanese'], variable: '--font-javanese', preload: false })
const buginese = Noto_Sans_Buginese({
  subsets: ['buginese'],
  weight: '400',
  variable: '--font-buginese',
  preload: false,
})
const rejang = Noto_Sans_Rejang({ subsets: ['rejang'], weight: '400', variable: '--font-rejang', preload: false })

// Tulisan, warna, dan gambar bisa diganti kurator kapan saja.
export const dynamic = 'force-dynamic'

export const metadata: Metadata = {
  title: { default: 'Opus, perpustakaan budaya daerah', template: '%s | Opus' },
  description:
    'Baca naskah, ungkapan, kriya, dan tradisi daerah dalam bahasa aslinya, lengkap dengan terjemahan, pelafalan, dan kuis.',
}

export const viewport: Viewport = { themeColor: '#232f72' }

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const [content, reader] = await Promise.all([loadSiteContent(), getReader()])
  const progress = reader && (await loadProgress(await getDatabase(), reader.id))
  const fonts = [display, body, javanese, buginese, rejang].map((font) => font.variable).join(' ')
  return (
    <html lang="id" className={fonts} style={toCssVariables(content)}>
      <body>
        <a className="skip-link" href="#isi">
          Langsung ke isi
        </a>
        <SiteContentProvider texts={content.texts} logoUrl={imageUrl(content.images, 'situs/logo')}>
          <ProgressProvider key={reader?.id} account={progress}>
            <SiteHeader />
            <main id="isi">{children}</main>
            <SiteFooter />
            <AskTiger />
          </ProgressProvider>
        </SiteContentProvider>
      </body>
    </html>
  )
}
