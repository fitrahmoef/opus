import { STATIONS } from '@/immersive/stations'
import { PLANET_RADIUS, STATION_PLACES, type MapPoint } from '@/immersive/world/nusantara'

export const MAP_MODELS = {
  'rumah-gadang': 'Rumah gadang',
  tongkonan: 'Tongkonan',
  'rumah-betang': 'Rumah betang',
  'rumah-bolon': 'Rumah bolon',
  'rumah-panggung': 'Rumah panggung Melayu',
  'julang-ngapak': 'Rumah julang ngapak',
  joglo: 'Joglo',
  honai: 'Honai',
  candi: 'Candi',
  'candi-bata': 'Candi bata',
  'candi-bentar': 'Candi bentar',
  pinisi: 'Perahu pinisi',
  gong: 'Gong',
  tifa: 'Tifa',
  'rumoh-aceh': 'Rumoh Aceh',
  'bubungan-tinggi': 'Rumah bubungan tinggi',
  leuit: 'Leuit',
  lumbung: 'Lumbung Sasak',
  baileo: 'Baileo',
  'kaki-seribu': 'Rumah kaki seribu',
  benteng: 'Benteng',
  tabut: 'Tabut',
  jalur: 'Perahu jalur',
  'kora-kora': 'Kora-kora',
  sandeq: 'Perahu sandeq',
  perahu: 'Perahu kecil',
  padaw: 'Padaw tujuh haluan',
  kain: 'Kain tradisional',
  siger: 'Siger',
  'ondel-ondel': 'Ondel-ondel',
  reog: 'Dadak merak reog',
  talawang: 'Talawang',
  lembuswana: 'Lembuswana',
  sasando: 'Sasando',
  kolintang: 'Kolintang',
  megalit: 'Arca megalit',
  sasi: 'Tanda sasi',
  bisj: 'Patung bisj',
  ngarot: 'Muda-mudi Ngarot',
  wedhatama: 'Kitab di atas meja',
  papan: 'Papan bergambar',
} as const
export type MapModel = keyof typeof MAP_MODELS

// Tempat di planet yang bisa langsung didatangi dari halaman arsip.
export interface Arrival {
  index: number
  isAsset: boolean
}

export function findArrival(slug: string, assets: readonly Pick<MapAsset, 'archiveSlug'>[]): Arrival | null {
  const station = STATIONS.findIndex((item) => item.slug === slug)
  if (station !== -1) return { index: station, isAsset: false }
  const asset = assets.findIndex(({ archiveSlug }) => archiveSlug === slug)
  return asset === -1 ? null : { index: asset, isAsset: true }
}

export interface MapAsset {
  id: string
  name: string
  description: string
  model: MapModel
  east: number
  north: number
  region: string | null
  archiveSlug: string | null
  // Kosong pada aset yang ditambahkan sebelum sumber wajib diisi.
  sourceName: string | null
  sourceUrl: string | null
}
export type MapAssetInput = Omit<MapAsset, 'id'>

export type PlacedAsset = MapAsset & { image: string | null }

export const MAX_MAP_ASSETS = 60
export const MAP_BOUNDS = { west: -3.6, east: 3.4, south: -1.15, north: 1.25 }

// Jarak minimal dalam satuan dunia, supaya bangunan dan halamannya tidak bertumpuk.
export const STATION_GAP = 6.5
export const ASSET_GAP = 4.6

export const latitudeOf = (north: number) => 2 * Math.atan(Math.exp(north)) - Math.PI / 2

export function distanceBetween([eastA, northA]: MapPoint, [eastB, northB]: MapPoint): number {
  const [a, b] = [latitudeOf(northA), latitudeOf(northB)]
  const cosine = Math.sin(a) * Math.sin(b) + Math.cos(a) * Math.cos(b) * Math.cos(eastA - eastB)
  return Math.acos(Math.min(1, Math.max(-1, cosine))) * PLANET_RADIUS
}

const PLACE_STEP = 0.1

export function suggestPlace(others: readonly MapAsset[]): MapPoint {
  const points: MapPoint[] = []
  for (let east = MAP_BOUNDS.west; east <= MAP_BOUNDS.east; east += PLACE_STEP) {
    for (let north = MAP_BOUNDS.south; north <= MAP_BOUNDS.north; north += PLACE_STEP) points.push([east, north])
  }
  points.sort((a, b) => Math.hypot(...a) - Math.hypot(...b))
  return points.find((point) => findPlaceProblem(point, others) === null) ?? points[0]
}

export function findPlaceProblem(point: MapPoint, others: readonly MapAsset[]): string | null {
  const station = STATIONS.find(({ slug }) => distanceBetween(point, STATION_PLACES[slug]) < STATION_GAP)
  if (station) return `Terlalu dekat dengan pameran ${station.label}. Geser ke luar lingkaran.`
  const other = others.find(({ east, north }) => distanceBetween(point, [east, north]) < ASSET_GAP)
  return other ? `Terlalu dekat dengan ${other.name}. Geser sedikit.` : null
}
