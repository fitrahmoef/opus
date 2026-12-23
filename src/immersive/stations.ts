export interface StationConfig {
  slug: string
  /** Nama pendek untuk daftar perhentian. */
  label: string
  hint: string
  action: string
  outcome: string
}

/** Urutan ini juga urutan pulau di planet, lihat stationDirection di world/terrain.ts. */
export const STATIONS = [
  {
    slug: 'angklung',
    label: 'Angklung',
    hint: 'Sentuh tabungnya satu per satu.',
    action: 'Goyangkan angklung',
    outcome: 'Satu angklung, satu nada. Melodi baru lengkap kalau dimainkan bersama.',
  },
  {
    slug: 'batik-tulis',
    label: 'Batik',
    hint: 'Kain mori ini masih putih.',
    action: 'Celupkan kain',
    outcome: 'Bagian yang tertutup malam menolak warna, lalu motifnya muncul.',
  },
  {
    slug: 'noken-papua',
    label: 'Noken',
    hint: 'Tas ini dirajut tangan, tanpa jahitan.',
    action: 'Ayunkan noken',
    outcome: 'Jaringnya melar mengikuti isi, dari umbi sampai buku.',
  },
  {
    slug: 'hanacaraka',
    label: 'Lontar',
    hint: 'Bilahnya masih terikat tali.',
    action: 'Buka bundel lontar',
    outcome: 'Baris pertamanya terbaca: hana caraka, ada dua utusan.',
  },
  {
    slug: 'dalihan-na-tolu',
    label: 'Dalihan',
    hint: 'Periuk ini ditopang tiga batu.',
    action: 'Angkat satu batu',
    outcome: 'Tanpa satu batu, periuknya miring. Ketiganya sama penting.',
  },
  {
    slug: 'subak-tri-hita-karana',
    label: 'Subak',
    hint: 'Sawah di bawah menunggu giliran air.',
    action: 'Alirkan air',
    outcome: 'Air turun dari petak ke petak sampai semua kebagian.',
  },
  {
    slug: 'pantun-gunung-daik',
    label: 'Gunung Daik',
    hint: 'Gunungnya bercabang tiga, persis seperti di pantun.',
    action: 'Nyalakan lampu colok',
    outcome: 'Lampunya menyala satu per satu. Budi yang baik dikenang juga.',
  },
] as const satisfies readonly StationConfig[]

export type StationSlug = (typeof STATIONS)[number]['slug']

export function stepStation(current: number | null, step: 1 | -1, total: number): number {
  if (current === null) return step === 1 ? 0 : total - 1
  return (current + step + total) % total
}
