import * as THREE from 'three'
import { createAngklung } from '@/immersive/models/angklung'
import { createBatik } from '@/immersive/models/batik'
import { createDalihan } from '@/immersive/models/dalihan'
import { createGunungDaik } from '@/immersive/models/gunungDaik'
import { createLontar } from '@/immersive/models/lontar'
import { createNoken } from '@/immersive/models/noken'
import { createSubak } from '@/immersive/models/subak'
import { STATIONS, type StationSlug } from '@/immersive/stations'
import { createRandom, type Exhibit } from '@/immersive/toolkit'
import { createAssetModel } from '@/immersive/world/assetModels'
import { BUILDINGS } from '@/immersive/world/buildings'
import { createFigure, type FigureColors } from '@/immersive/world/figure'
import { createPlant, type PlantKind } from '@/immersive/world/flora'
import {
  PLANET_RADIUS,
  regionAt,
  REGIONS,
  shoreDistance,
  stationDirection,
  stepOnSphere,
  toDirection,
  type Obstacle,
} from '@/immersive/world/terrain'
import type { PlacedAsset } from '@/lib/mapPlaces'

const STANDING_DISTANCE = 2.7
const ASSET_STANDING_DISTANCE = 2.6
const ASSET_SCALE = 0.85
// Jarak pohon liar dari pameran dan dari aset tambahan.
const WILD_GAP = { station: 6.5, asset: 3.8 }
// Titik kamera saat pemain memandang aset. Pohon di sini akan menutupi layar.
const ASSET_CAMERA_DISTANCE = 6.5
// Titik-titik dari aset ke kamera yang tidak boleh tertutup pohon pameran di dekatnya.
const ASSET_VIEW = { steps: [0, 2.2, 4.4, ASSET_CAMERA_DISTANCE], gap: 1.8 }
const PLANT_ATTEMPTS = 40
const PLANTS_PER_ISLAND = 9
const WILD_PLANTS = 44
const WILD_ATTEMPTS = 3000

interface IslandStyle {
  building: [x: number, z: number, turn: number]
  plants: PlantKind[]
  keeper: FigureColors
}

const STYLES: Record<StationSlug, IslandStyle> = {
  angklung: { building: [-2.7, -3, 0.5], plants: ['bamboo', 'bamboo', 'tree'], keeper: { shirt: '#3b4a8f', cloth: '#7a4a2f' } },
  'batik-tulis': { building: [2.6, -3.3, -0.4], plants: ['tree', 'palm'], keeper: { shirt: '#7b4422', cloth: '#232f72' } },
  'noken-papua': { building: [-2.4, -2.8, 0.5], plants: ['pine', 'tree'], keeper: { shirt: '#c9853c', cloth: '#9c3b34' } },
  hanacaraka: { building: [2.5, -3.1, -0.5], plants: ['tree', 'tree', 'palm'], keeper: { shirt: '#2f3350', cloth: '#a0763c' } },
  'dalihan-na-tolu': { building: [-2.8, -2.9, 0.6], plants: ['pine', 'pine', 'tree'], keeper: { shirt: '#1b1d3a', cloth: '#a83a32' } },
  'subak-tri-hita-karana': { building: [2.9, -2.6, -0.6], plants: ['palm', 'tree'], keeper: { shirt: '#f4f1e8', cloth: '#d9a441' } },
  'pantun-gunung-daik': { building: [3.3, -1.2, -0.9], plants: ['palm', 'palm', 'tree'], keeper: { shirt: '#3f7f8f', cloth: '#e9c34f' } },
}

export interface Island {
  exhibit: Exhibit
  direction: THREE.Vector3
  standing: THREE.Vector3
  update: (time: number, delta: number, player: THREE.Vector3) => void
}

export interface AssetPlace {
  direction: THREE.Vector3
  standing: THREE.Vector3
  camera: THREE.Vector3
}

interface Frame {
  up: THREE.Vector3
  right: THREE.Vector3
  front: THREE.Vector3
}

function createFrame(up: THREE.Vector3): Frame {
  const reference = Math.abs(up.y) < 0.8 ? new THREE.Vector3(0, 1, 0) : new THREE.Vector3(0, 0, 1)
  const right = reference.cross(up).normalize()
  return { up, right, front: right.clone().cross(up).normalize() }
}

function directionAt({ up, right, front }: Frame, x: number, z: number): THREE.Vector3 {
  const distance = Math.hypot(x, z)
  if (distance === 0) return up.clone()
  const tangent = right.clone().multiplyScalar(x / distance).addScaledVector(front, z / distance)
  return stepOnSphere(up, tangent, distance)
}

function place(object: THREE.Object3D, frame: Frame, x: number, z: number, turn: number): THREE.Vector3 {
  const direction = directionAt(frame, x, z)
  const base = new THREE.Quaternion().setFromRotationMatrix(
    new THREE.Matrix4().makeBasis(frame.right, frame.up, frame.front),
  )
  const curve = new THREE.Quaternion().setFromUnitVectors(frame.up, direction)
  const spin = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), turn)
  object.position.copy(direction).multiplyScalar(PLANET_RADIUS)
  object.quaternion.copy(curve).multiply(base).multiply(spin)
  return direction
}

export function createIslands(
  scriptFont: string,
  playNote: (frequency: number) => void,
  assets: readonly PlacedAsset[],
) {
  const factories: Record<StationSlug, () => Exhibit> = {
    angklung: () => createAngklung(playNote),
    'batik-tulis': createBatik,
    'noken-papua': createNoken,
    hanacaraka: () => createLontar(scriptFont),
    'dalihan-na-tolu': createDalihan,
    'subak-tri-hita-karana': createSubak,
    'pantun-gunung-daik': createGunungDaik,
  }
  const group = new THREE.Group()
  const obstacles: Obstacle[] = []
  const buildings: THREE.Object3D[] = []

  const assetViews = assets.flatMap(({ east, north }) => {
    const frame = createFrame(toDirection([east, north]))
    return ASSET_VIEW.steps.map((distance) => directionAt(frame, 0, distance))
  })
  const canPlant = (spot: THREE.Vector3) =>
    shoreDistance(spot) > 0.02 &&
    assetViews.every((view) => view.angleTo(spot) * PLANET_RADIUS > ASSET_VIEW.gap)

  const islands = STATIONS.map(({ slug }, index): Island => {
    const direction = stationDirection(slug)
    const frame = createFrame(direction)
    const style = STYLES[slug]

    const exhibit = factories[slug]()
    exhibit.group.userData.station = index
    place(exhibit.group, frame, 0, 0, 0)
    obstacles.push({ center: direction, radius: 1.75 })

    const building = BUILDINGS[slug]()
    buildings.push(building)
    const [x, z, turn] = style.building
    obstacles.push({ center: place(building, frame, x, z, turn), radius: 1.9 })

    const keeper = createFigure(style.keeper)
    const keeperDirection = place(keeper.group, frame, -2.35, 0.9, 0.75)
    keeper.group.scale.setScalar(1.15)
    obstacles.push({ center: keeperDirection, radius: 0.45 })
    group.add(exhibit.group, building, keeper.group)

    for (const plant of scatterPlants(index, style, (x, z) => canPlant(directionAt(frame, x, z)))) {
      obstacles.push({ center: place(plant.object, frame, plant.x, plant.z, plant.turn), radius: 0.4 })
      group.add(plant.object)
    }

    return {
      exhibit,
      direction,
      standing: directionAt(frame, 0, STANDING_DISTANCE),
      update: (time, delta, player) => {
        exhibit.update(time, delta)
        const isVisitorNear = player.angleTo(keeperDirection) * PLANET_RADIUS < 4.5
        if (isVisitorNear) keeper.wave(time)
        else keeper.rest()
      },
    }
  })

  const assetPlaces = assets.map((asset): AssetPlace => {
    const direction = toDirection([asset.east, asset.north])
    const frame = createFrame(direction)
    const model = createAssetModel(asset)
    model.scale.setScalar(ASSET_SCALE)
    place(model, frame, 0, 0, 0)
    obstacles.push({ center: direction, radius: 1.6 })
    buildings.push(model)
    group.add(model)
    return {
      direction,
      standing: directionAt(frame, 0, ASSET_STANDING_DISTANCE),
      camera: directionAt(frame, 0, ASSET_CAMERA_DISTANCE),
    }
  })

  const taken = [
    ...islands.map(({ direction }) => ({ direction, gap: WILD_GAP.station })),
    ...assetPlaces.flatMap(({ direction, camera }) => [
      { direction, gap: WILD_GAP.asset },
      { direction: camera, gap: WILD_GAP.asset },
    ]),
  ]
  for (const { object, direction } of scatterWilds(taken)) {
    obstacles.push({ center: direction, radius: 0.4 })
    group.add(object)
  }
  group.updateMatrixWorld(true)
  return { group, islands, assetPlaces, obstacles, buildings }
}

function scatterPlants(seed: number, style: IslandStyle, canPlant: (x: number, z: number) => boolean) {
  const random = createRandom(seed * 97 + 13)
  const [buildingX, buildingZ] = style.building
  const plants: { object: THREE.Object3D; x: number; z: number; turn: number }[] = []

  for (let attempt = 0; attempt < PLANT_ATTEMPTS && plants.length < PLANTS_PER_ISLAND; attempt += 1) {
    const angle = random() * Math.PI * 2
    const distance = 2.9 + random() * 1.9
    const x = Math.cos(angle) * distance
    const z = Math.sin(angle) * distance
    // Sisi depan dibiarkan lapang untuk pemain dan kamera.
    const isInFront = z > 0 && Math.abs(x) < 2.8
    const isInBuilding = Math.hypot(x - buildingX, z - buildingZ) < 2.1
    const isCrowded = plants.some((plant) => Math.hypot(x - plant.x, z - plant.z) < 1)
    if (isInFront || isInBuilding || isCrowded || !canPlant(x, z)) continue
    const kind = style.plants[Math.floor(random() * style.plants.length)]
    plants.push({ object: createPlant(kind, 0.75 + random() * 0.4), x, z, turn: random() * Math.PI * 2 })
  }
  return plants
}

const WILD_KINDS: Record<string, PlantKind[]> = {
  sumatra: ['pine', 'tree', 'palm'],
  jawa: ['tree', 'bamboo'],
  papua: ['pine', 'tree'],
}

// Pohon di daratan yang tidak punya pameran, supaya semua pulau tampak hidup.
function scatterWilds(taken: readonly { direction: THREE.Vector3; gap: number }[]) {
  const random = createRandom(712)
  const wilds: { object: THREE.Object3D; direction: THREE.Vector3 }[] = []
  for (let attempt = 0; attempt < WILD_ATTEMPTS && wilds.length < WILD_PLANTS; attempt += 1) {
    const y = random() * 1.8 - 0.9
    const angle = random() * Math.PI * 2
    const spread = Math.sqrt(1 - y * y)
    const direction = new THREE.Vector3(Math.cos(angle) * spread, y, Math.sin(angle) * spread)
    const isFarFrom = (other: THREE.Vector3, distance: number) => other.angleTo(direction) * PLANET_RADIUS > distance
    if (shoreDistance(direction) < 0.03) continue
    if (!taken.every((spot) => isFarFrom(spot.direction, spot.gap))) continue
    if (!wilds.every((wild) => isFarFrom(wild.direction, 1.8))) continue
    const kinds = WILD_KINDS[REGIONS[regionAt(direction)]] ?? ['palm', 'tree']
    const object = createPlant(kinds[Math.floor(random() * kinds.length)], 0.9 + random() * 0.6)
    place(object, createFrame(direction), 0, 0, random() * Math.PI * 2)
    wilds.push({ object, direction })
  }
  return wilds
}
