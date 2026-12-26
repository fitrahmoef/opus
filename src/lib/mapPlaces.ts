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
  'candi-bentar': 'Candi bentar',
  pinisi: 'Perahu pinisi',
  gong: 'Gong',
  tifa: 'Tifa',
  papan: 'Papan bergambar',
} as const
export type MapModel = keyof typeof MAP_MODELS

export interface MapAsset {
  id: string
  name: string
  description: string
  model: MapModel
  /** Letak di peta datar yang sama dengan garis pantai. */
  east: number
  north: number
  archiveSlug: string | null
}
export type MapAssetInput = Omit<MapAsset, 'id'>

/** Yang dikirim ke planet 3D, lengkap dengan alamat fotonya. */
export type PlacedAsset = MapAsset & { image: string | null }

export const MAX_MAP_ASSETS = 30
export const MAP_BOUNDS = { west: -3.6, east: 3.4, south: -1.15, north: 1.25 }

/** Jarak minimal dalam satuan dunia, supaya bangunan dan halamannya tidak bertumpuk. */
export const STATION_GAP = 6.5
export const ASSET_GAP = 4.6

export const latitudeOf = (north: number) => 2 * Math.atan(Math.exp(north)) - Math.PI / 2

export function distanceBetween([eastA, northA]: MapPoint, [eastB, northB]: MapPoint): number {
  const [a, b] = [latitudeOf(northA), latitudeOf(northB)]
  const cosine = Math.sin(a) * Math.sin(b) + Math.cos(a) * Math.cos(b) * Math.cos(eastA - eastB)
  return Math.acos(Math.min(1, Math.max(-1, cosine))) * PLANET_RADIUS
}

/** Daerah darat yang belum punya pameran, dari Kalimantan ke pulau lain. */
const OPEN_PLACES: readonly MapPoint[] = [
  [-0.5, 0.35],
  [-2.4, 0.2],
  [0.65, 0.05],
  [-2, -0.2],
  [-0.6, 0.1],
  [1.6, 0.1],
]

/** Titik awal penanda peta untuk aset baru. */
export function suggestPlace(others: readonly MapAsset[]): MapPoint {
  return OPEN_PLACES.find((point) => findPlaceProblem(point, others) === null) ?? OPEN_PLACES[0]
}

/** Penjelasan kenapa sebuah titik tidak bisa dipakai, atau null bila kosong. */
export function findPlaceProblem(point: MapPoint, others: readonly MapAsset[]): string | null {
  const station = STATIONS.find(({ slug }) => distanceBetween(point, STATION_PLACES[slug]) < STATION_GAP)
  if (station) return `Terlalu dekat dengan pameran ${station.label}. Geser ke luar lingkaran.`
  const other = others.find(({ east, north }) => distanceBetween(point, [east, north]) < ASSET_GAP)
  return other ? `Terlalu dekat dengan ${other.name}. Geser sedikit.` : null
}
