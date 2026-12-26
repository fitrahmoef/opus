import { MathUtils, Vector3 } from 'three'
import { STATIONS, type StationSlug } from '@/immersive/stations'
import { COASTLINES, PLANET_RADIUS, STATION_PLACES, type MapPoint } from '@/immersive/world/nusantara'

export { PLANET_RADIUS }
export const SEA_RADIUS = PLANET_RADIUS - 0.2
const SEABED_DEPTH = 0.7

/** Halaman pameran selalu daratan, walau pantai aslinya lebih sempit. */
const COURT_ANGLE = 3.8 / PLANET_RADIUS
/** Aset tambahan cukup halaman kecil, jadi bisa ditaruh di pulau sempit atau di laut. */
const ASSET_COURT_ANGLE = 3.3 / PLANET_RADIUS
/** Lebih jauh dari ini ke pantai tidak perlu dihitung. */
const FAR_SHORE = 0.18
/** Di atas lintang ini (radian) hanya ada laut, jadi tidak dihitung. */
const POLAR_LATITUDE = 1.2
const NEAR_COURT = Math.cos(COURT_ANGLE + FAR_SHORE)
const GRID = { columns: 512, rows: 256 }
const FULL_TURN = Math.PI * 2

export const REGIONS = Object.keys(COASTLINES)

export function toDirection([east, north]: MapPoint): Vector3 {
  const latitude = 2 * Math.atan(Math.exp(north)) - Math.PI / 2
  const spread = Math.cos(latitude)
  return new Vector3(spread * Math.sin(east), Math.sin(latitude), spread * Math.cos(east))
}

export function stationDirection(slug: StationSlug): Vector3 {
  return toDirection(STATION_PLACES[slug])
}

interface Court {
  center: Vector3
  angle: number
}

const stationCourts: Court[] = STATIONS.map(({ slug }) => ({ center: stationDirection(slug), angle: COURT_ANGLE }))
let courts = stationCourts

const longitudeAt = (column: number) => (column / GRID.columns - 0.5) * FULL_TURN
const columnAt = (longitude: number) => (longitude / FULL_TURN + 0.5) * GRID.columns
const wrapColumn = (column: number) => ((column % GRID.columns) + GRID.columns) % GRID.columns

/** Menandai sel di dalam garis pantai, baris demi baris. */
function fillInside(points: readonly MapPoint[], y: number, mark: (column: number) => void) {
  const crossings: number[] = []
  points.forEach(([ax, ay], index) => {
    const [bx, by] = points[(index + 1) % points.length]
    if (ay > y !== by > y) crossings.push(ax + ((bx - ax) * (y - ay)) / (by - ay))
  })
  crossings.sort((first, second) => first - second)
  for (let index = 0; index + 1 < crossings.length; index += 2) {
    const last = columnAt(crossings[index + 1])
    for (let column = Math.ceil(columnAt(crossings[index])); column <= last; column += 1) mark(wrapColumn(column))
  }
}

/** Menggabungkan halaman setiap pameran ke daratan. */
function addCourts(shores: Float32Array) {
  const { columns, rows } = GRID
  const direction = new Vector3()
  for (let cell = 0; cell < shores.length; cell += 1) {
    const latitude = ((Math.floor(cell / columns) + 0.5) / rows - 0.5) * Math.PI
    const longitude = longitudeAt(cell % columns)
    const spread = Math.cos(latitude)
    direction.set(spread * Math.sin(longitude), Math.sin(latitude), spread * Math.cos(longitude))
    for (const { center, angle } of courts) {
      const closeness = direction.dot(center)
      if (closeness < NEAR_COURT) continue
      shores[cell] = Math.max(shores[cell], angle - Math.acos(Math.min(1, closeness)))
    }
  }
}

/**
 * Jarak ke pantai untuk seluruh planet, dihitung sekali. Setiap ruas pantai hanya mengisi sel di
 * sekitarnya, supaya halaman tetap cepat terbuka di ponsel.
 */
function createCoastGrid() {
  const { columns, rows } = GRID
  const shores = new Float32Array(columns * rows).fill(FAR_SHORE)
  const regions = new Uint8Array(columns * rows)
  const isLand = new Uint8Array(columns * rows)

  for (let row = 0; row < rows; row += 1) {
    const latitude = ((row + 0.5) / rows - 0.5) * Math.PI
    if (Math.abs(latitude) > POLAR_LATITUDE) continue
    const y = Math.atanh(Math.sin(latitude))
    // Mercator membesarkan daerah jauh dari khatulistiwa, jadi jaraknya dikecilkan lagi.
    const scale = Math.cos(latitude)
    const reach = FAR_SHORE / scale

    REGIONS.forEach((name, region) => {
      for (const points of COASTLINES[name]) {
        points.forEach(([ax, ay], index) => {
          const [bx, by] = points[(index + 1) % points.length]
          if (y < Math.min(ay, by) - reach || y > Math.max(ay, by) + reach) return
          const dx = bx - ax
          const dy = by - ay
          const last = columnAt(Math.max(ax, bx) + reach)
          for (let column = Math.ceil(columnAt(Math.min(ax, bx) - reach)); column <= last; column += 1) {
            const x = longitudeAt(column)
            const along = MathUtils.clamp(((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy), 0, 1)
            const distance = Math.hypot(x - ax - along * dx, y - ay - along * dy) * scale
            const cell = row * columns + wrapColumn(column)
            if (distance >= shores[cell]) continue
            shores[cell] = distance
            regions[cell] = region
          }
        })
      }
    })
    REGIONS.forEach((name, region) => {
      for (const points of COASTLINES[name]) {
        fillInside(points, y, (column) => {
          isLand[row * columns + column] = 1
          regions[row * columns + column] = region
        })
      }
    })
  }
  const coast = shores.map((shore, cell) => (isLand[cell] ? shore : -shore))
  addCourts(coast)
  return { shores: coast, regions }
}

let coastGrid: ReturnType<typeof createCoastGrid> | null = null

/** Menyiapkan daratan untuk aset kurator. Dipanggil sebelum planet dibentuk. */
export function setAssetCourts(centers: readonly Vector3[]) {
  courts = [...stationCourts, ...centers.map((center) => ({ center, angle: ASSET_COURT_ANGLE }))]
  coastGrid = null
}

function locate({ x, y, z }: Vector3) {
  const { columns, rows } = GRID
  return {
    column: ((Math.atan2(x, z) / FULL_TURN + 0.5) * columns) % columns,
    row: MathUtils.clamp((Math.asin(MathUtils.clamp(y, -1, 1)) / Math.PI + 0.5) * rows - 0.5, 0, rows - 1),
  }
}

/** Nomor wilayah terdekat di REGIONS. */
export function regionAt(direction: Vector3): number {
  coastGrid ??= createCoastGrid()
  const { column, row } = locate(direction)
  return coastGrid.regions[Math.round(row) * GRID.columns + (Math.round(column) % GRID.columns)]
}

/** Positif di daratan, negatif di laut. Nilainya jarak sudut ke garis pantai. */
export function shoreDistance(direction: Vector3): number {
  coastGrid ??= createCoastGrid()
  const { shores } = coastGrid
  const { column, row } = locate(direction)
  const west = Math.floor(column)
  const south = Math.floor(row)
  const read = (atColumn: number, atRow: number) =>
    shores[Math.min(atRow, GRID.rows - 1) * GRID.columns + (atColumn % GRID.columns)]
  const mix = column - west
  return MathUtils.lerp(
    MathUtils.lerp(read(west, south), read(west + 1, south), mix),
    MathUtils.lerp(read(west, south + 1), read(west + 1, south + 1), mix),
    row - south,
  )
}

export function groundRadius(shore: number): number {
  return PLANET_RADIUS - SEABED_DEPTH * (1 - MathUtils.smoothstep(shore, -0.05, 0.035))
}

/** Arah singgung menuju target, tegak lurus terhadap posisi. */
export function tangentToward(position: Vector3, target: Vector3): Vector3 {
  const tangent = target.clone().addScaledVector(position, -target.dot(position))
  if (tangent.lengthSq() < 1e-8) tangent.set(position.y, position.z, position.x).cross(position)
  return tangent.normalize()
}

/** Melangkah di permukaan bola. Jarak dalam satuan dunia. */
export function stepOnSphere(position: Vector3, tangent: Vector3, distance: number): Vector3 {
  const angle = distance / PLANET_RADIUS
  return position
    .clone()
    .multiplyScalar(Math.cos(angle))
    .addScaledVector(tangent, Math.sin(angle))
    .normalize()
}

export interface Obstacle {
  center: Vector3
  radius: number
}

/** Mendorong posisi keluar dari lingkaran penghalang. */
export function avoidObstacles(position: Vector3, obstacles: readonly Obstacle[]): Vector3 {
  return obstacles.reduce((current, { center, radius }) => {
    const distance = current.angleTo(center) * PLANET_RADIUS
    if (distance >= radius) return current
    return stepOnSphere(center, tangentToward(center, current), radius)
  }, position)
}
