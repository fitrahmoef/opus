import type { Client } from '@libsql/client'
import { cache } from 'react'
import { createTranslate, TEXT_ENTRIES, type TextOverrides, type Translate } from '@/data/siteText'
import { getDatabase } from '@/lib/db'
import { imageUrl, listImageVersions, type ImageVersions } from '@/lib/images'
import { SITE_IMAGE_NAMES, THEME_COLORS, THEME_NAMES, type ThemeOverrides } from '@/lib/siteTheme'

export interface SiteContent {
  texts: TextOverrides
  theme: ThemeOverrides
  images: ImageVersions
}

const TEXT_PREFIX = 'teks:'
const COLOR_PREFIX = 'warna:'
const HEX_COLOR = /^#[0-9a-f]{6}$/i

const pickPrefix = (settings: [string, string][], prefix: string) =>
  Object.fromEntries(settings.filter(([key]) => key.startsWith(prefix)).map(([key, value]) => [key.slice(prefix.length), value]))

export async function readSiteContent(db: Client): Promise<SiteContent> {
  const [settings, images] = await Promise.all([
    db.execute('SELECT key, value FROM site_settings'),
    listImageVersions(db),
  ])
  const entries = settings.rows.map((row): [string, string] => [String(row.key), String(row.value)])
  const theme = Object.entries(pickPrefix(entries, COLOR_PREFIX)).filter(([, color]) => HEX_COLOR.test(color))
  return { texts: pickPrefix(entries, TEXT_PREFIX), theme: Object.fromEntries(theme), images }
}

/** Situs tetap terbuka dengan tampilan bawaan bila pengaturannya gagal dibaca. */
export const loadSiteContent = cache(async (): Promise<SiteContent> => {
  try {
    return await readSiteContent(await getDatabase())
  } catch (error) {
    console.error('Pengaturan tampilan gagal dibaca:', error)
    return { texts: {}, theme: {}, images: {} }
  }
})

export async function getText(): Promise<Translate> {
  return createTranslate((await loadSiteContent()).texts)
}

/** Nilai yang sama dengan bawaan dihapus, supaya ikut berubah bila bawaannya diperbarui. */
async function saveSettings(db: Client, entries: { key: string; value: string; initial: string }[]): Promise<void> {
  if (entries.length === 0) return
  await db.batch(
    entries.map(({ key, value, initial }) =>
      value === '' || value === initial
        ? { sql: 'DELETE FROM site_settings WHERE key = ?', args: [key] }
        : {
            sql: `INSERT INTO site_settings (key, value) VALUES (?, ?)
              ON CONFLICT (key) DO UPDATE SET value = excluded.value`,
            args: [key, value],
          },
    ),
    'write',
  )
}

export function saveTexts(db: Client, texts: TextOverrides): Promise<void> {
  return saveSettings(
    db,
    TEXT_ENTRIES.filter(({ key }) => key in texts).map(({ key, text }) => ({
      key: TEXT_PREFIX + key,
      value: texts[key],
      initial: text,
    })),
  )
}

export function saveTheme(db: Client, theme: ThemeOverrides): Promise<void> {
  return saveSettings(
    db,
    THEME_NAMES.filter((name) => name in theme).map((name) => ({
      key: COLOR_PREFIX + name,
      value: theme[name]!,
      initial: THEME_COLORS[name].color,
    })),
  )
}

/** Variabel CSS untuk elemen html. Yang tidak diubah tetap memakai nilai di base.css. */
export function toCssVariables({ theme, images }: SiteContent): Record<`--${string}`, string> {
  const motifs = SITE_IMAGE_NAMES.filter((name) => name !== 'logo').flatMap((name) => {
    const url = imageUrl(images, `situs/${name}`)
    return url ? [[`--${name}`, `url('${url}')`]] : []
  })
  const colors = Object.entries(theme).map(([name, color]) => [`--${name}`, color])
  return Object.fromEntries([...colors, ...motifs])
}
