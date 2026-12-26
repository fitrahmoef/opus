export const THEME_COLORS = {
  nila: { label: 'Kepala dan kaki halaman', color: '#232f72', pairs: 'putih' },
  'nila-dalam': { label: 'Latar kaki halaman dan panel 3D', color: '#18215a', pairs: 'putih' },
  tinta: { label: 'Tulisan dan tombol', color: '#1b1d3a', pairs: 'putih' },
  kabut: { label: 'Latar halaman', color: '#edf0f8', pairs: 'tinta' },
  mengkudu: { label: 'Peringatan', color: '#b3263a', pairs: 'putih' },
  naskah: { label: 'Kategori Naskah', color: '#ebcf86', pairs: 'tinta' },
  bahasa: { label: 'Kategori Bahasa & Audio', color: '#eba9a4', pairs: 'tinta' },
  kriya: { label: 'Kategori Kriya', color: '#93c9ba', pairs: 'tinta' },
  tradisi: { label: 'Kategori Tradisi', color: '#f0a767', pairs: 'tinta' },
} as const
export type ThemeColor = keyof typeof THEME_COLORS
export const THEME_NAMES = Object.keys(THEME_COLORS) as ThemeColor[]
export type ThemeOverrides = Partial<Record<ThemeColor, string>>

export const SITE_IMAGES = {
  logo: 'Logo situs',
  'motif-naskah': 'Motif kategori Naskah',
  'motif-bahasa': 'Motif kategori Bahasa & Audio',
  'motif-kriya': 'Motif kategori Kriya',
  'motif-tradisi': 'Motif kategori Tradisi',
} as const
export type SiteImage = keyof typeof SITE_IMAGES
export const SITE_IMAGE_NAMES = Object.keys(SITE_IMAGES) as SiteImage[]

/** Batas keterbacaan teks biasa menurut WCAG AA. */
const MIN_CONTRAST = 4.5

function luminance(hex: string): number {
  const [red, green, blue] = [1, 3, 5].map((start) => {
    const channel = parseInt(hex.slice(start, start + 2), 16) / 255
    return channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4
  })
  return 0.2126 * red + 0.7152 * green + 0.0722 * blue
}

export function contrastRatio(first: string, second: string): number {
  const [light, dark] = [luminance(first), luminance(second)].sort((a, b) => b - a)
  return (light + 0.05) / (dark + 0.05)
}

/** Nama warna yang membuat tulisan di atasnya sulit dibaca. */
export function findUnreadable(theme: ThemeOverrides): ThemeColor[] {
  const colorOf = (name: ThemeColor) => theme[name] ?? THEME_COLORS[name].color
  return THEME_NAMES.filter((name) => {
    const other = THEME_COLORS[name].pairs === 'putih' ? '#ffffff' : colorOf('tinta')
    return contrastRatio(colorOf(name), other) < MIN_CONTRAST
  })
}
