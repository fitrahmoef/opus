import type { Metadata } from 'next'
import Link from 'next/link'
import { submitImages, submitTexts, submitTheme } from '@/app/kurator/tampilan/actions'
import { CuratorForm, type FormField } from '@/components/curator/CuratorForm'
import { TEXT_ENTRIES, TEXT_PAGES } from '@/data/siteText'
import { requireCurator } from '@/lib/curatorSession'
import { imageUrl } from '@/lib/images'
import { loadSiteContent, type SiteContent } from '@/lib/siteContent'
import { SITE_IMAGE_NAMES, SITE_IMAGES, THEME_COLORS, THEME_NAMES } from '@/lib/siteTheme'

export const metadata: Metadata = { title: 'Atur tampilan', robots: { index: false } }

const LONG_TEXT = 60
const VERY_LONG_TEXT = 500

export default async function AppearancePage({ searchParams }: { searchParams: Promise<{ bagian?: string }> }) {
  await requireCurator()
  const section = (await searchParams).bagian ?? TEXT_PAGES[0].id
  const page = TEXT_PAGES.find(({ id }) => id === section)
  const content = await loadSiteContent()

  return (
    <div className="narrow-page">
      <h1>Tampilan situs</h1>
      <p className="lead">Pilih bagian yang ingin diubah. Perubahannya langsung terlihat oleh semua pengunjung.</p>
      <nav className="curator-sections" aria-label="Bagian tampilan">
        {[{ id: 'gambar', label: 'Gambar' }, { id: 'warna', label: 'Warna' }, ...TEXT_PAGES].map(({ id, label }) => (
          <Link key={id} href={`/kurator/tampilan?bagian=${id}`} aria-current={id === section ? 'page' : undefined}>
            {label}
          </Link>
        ))}
      </nav>
      {section === 'gambar' && <ImageForm content={content} />}
      {section === 'warna' && <ThemeForm content={content} />}
      {page && (
        <>
          <p className="curator-visit">
            <Link href={page.path}>Buka halamannya</Link>
          </p>
          <CuratorForm
            key={page.id}
            action={submitTexts}
            groups={[
              {
                title: page.label,
                hint: 'Kosongkan kolom untuk memakai tulisan bawaan. Kata dalam kurung kurawal, misalnya {jumlah}, diisi otomatis oleh situs.',
                fields: listTextFields(page.id, content.texts),
              },
            ]}
            submitLabel="Simpan tulisan"
          />
        </>
      )}
    </div>
  )
}

function listTextFields(pageId: string, texts: SiteContent['texts']): FormField[] {
  return TEXT_ENTRIES.filter(({ key }) => key.startsWith(`${pageId}.`)).map(({ key, label, text }) => {
    const value = texts[key] ?? text
    const isLong = text.length > LONG_TEXT
    return {
      name: key,
      label,
      value,
      kind: isLong ? 'textarea' : 'text',
      rows: text.length > VERY_LONG_TEXT ? 24 : 3,
      hint: key in texts && text.length <= VERY_LONG_TEXT ? `Bawaan: ${text}` : undefined,
    }
  })
}

function ThemeForm({ content }: { content: SiteContent }) {
  return (
    <CuratorForm
      action={submitTheme}
      groups={[
        {
          title: 'Warna',
          hint: 'Berlaku untuk halaman biasa. Ruang perpustakaan dan planet 3D memakai warnanya sendiri.',
          fields: [
            ...THEME_NAMES.map((name) => ({
              name,
              label: THEME_COLORS[name].label,
              kind: 'color' as const,
              value: content.theme[name] ?? THEME_COLORS[name].color,
            })),
            { name: 'bawaan', label: 'Kembalikan semua warna bawaan', kind: 'checkbox' },
          ],
        },
      ]}
      submitLabel="Simpan warna"
    />
  )
}

function ImageForm({ content }: { content: SiteContent }) {
  return (
    <CuratorForm
      action={submitImages}
      groups={SITE_IMAGE_NAMES.map((name) => {
        const current = imageUrl(content.images, `situs/${name}`)
        return {
          title: SITE_IMAGES[name],
          hint:
            name === 'logo'
              ? 'Paling pas gambar persegi dengan latar tembus pandang.'
              : 'Gambar diulang seperti ubin, jadi pilih pola yang tepinya bersambung.',
          fields: [
            {
              name,
              label: 'Ganti gambar',
              kind: 'image',
              preview: current ?? DEFAULT_IMAGES[name],
              hint: 'JPG, PNG, atau WebP, maksimal 2 MB.',
            },
            ...(current ? [{ name: `hapus-${name}`, label: 'Kembalikan gambar bawaan', kind: 'checkbox' as const }] : []),
          ],
        }
      })}
      submitLabel="Simpan gambar"
    />
  )
}

const DEFAULT_IMAGES = {
  logo: '/logo/harimau.svg',
  'motif-naskah': '/motif/kawung.svg',
  'motif-bahasa': '/motif/mega.svg',
  'motif-kriya': '/motif/parang.svg',
  'motif-tradisi': '/motif/tumpal.svg',
}
