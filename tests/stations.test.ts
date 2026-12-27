import { Vector3 } from 'three'
import { expect, test } from 'vitest'
import { SEED_MAP_ASSETS } from '@/data/mapAssets'
import { SEED_ARCHIVES } from '@/data/seed'
import { STATIONS, stepStation, type StationSlug } from '@/immersive/stations'
import {
  avoidObstacles,
  PLANET_RADIUS,
  regionAt,
  REGIONS,
  shoreDistance,
  stationDirection,
  stepOnSphere,
  tangentToward,
} from '@/immersive/world/terrain'
import { createWalker } from '@/immersive/world/walker'
import { findArrival } from '@/lib/mapPlaces'

test('arsip menunjuk ke pameran atau aset budayanya di planet', () => {
  expect(findArrival('angklung', SEED_MAP_ASSETS)).toEqual({ index: 0, isAsset: false })
  const arrival = findArrival('pacu-jalur', SEED_MAP_ASSETS)
  expect(arrival?.isAsset && SEED_MAP_ASSETS[arrival.index].name).toBe('Pacu Jalur')
  expect(findArrival('', SEED_MAP_ASSETS)).toBeNull()
  for (const { slug } of SEED_ARCHIVES) expect(findArrival(slug, SEED_MAP_ASSETS), slug).not.toBeNull()
})

const islands = STATIONS.map(({ slug }) => stationDirection(slug))

test('setiap pameran punya arsip di koleksi awal', () => {
  const slugs = SEED_ARCHIVES.map((archive) => archive.slug)
  for (const { slug } of STATIONS) expect(slugs).toContain(slug)
})

test('navigasi berputar dari ujung ke awal dan sebaliknya', () => {
  expect(stepStation(null, 1, 7)).toBe(0)
  expect(stepStation(6, 1, 7)).toBe(0)
  expect(stepStation(0, -1, 7)).toBe(6)
})

test('setiap pameran di daratan dan cukup berjauhan', () => {
  islands.forEach((island, index) => {
    expect(shoreDistance(island)).toBeGreaterThan(0)
    for (const other of islands.slice(index + 1)) {
      // Panel terbuka dalam jarak 4,2, jadi dua pameran tidak boleh berebut pengunjung.
      expect(island.angleTo(other) * PLANET_RADIUS).toBeGreaterThan(2 * 4.2)
    }
  })
})

test('langkah tetap di permukaan dan menempuh jarak yang diminta', () => {
  const start = new Vector3(0, 1, 0)
  const next = stepOnSphere(start, tangentToward(start, new Vector3(1, 0, 0)), 3)
  expect(next.length()).toBeCloseTo(1)
  expect(next.angleTo(start) * PLANET_RADIUS).toBeCloseTo(3)
})

test('pemain tidak bisa berdiri di dalam penghalang', () => {
  const center = new Vector3(0, 1, 0)
  const inside = stepOnSphere(center, new Vector3(1, 0, 0), 0.5)
  const pushed = avoidObstacles(inside, [{ center, radius: 2 }])
  expect(pushed.angleTo(center) * PLANET_RADIUS).toBeCloseTo(2)
})

test('perjalanan otomatis sampai ke semua pulau walau jalurnya terhalang', () => {
  const obstacles = islands.map((center) => ({ center, radius: 1.75 }))
  const standing = islands.map((island) => stepOnSphere(island, tangentToward(island, new Vector3(0.3, 0.5, 0.8)), 2.7))
  const walker = createWalker(standing[0], obstacles)

  for (const target of standing) {
    walker.setGoal(target)
    for (let frame = 0; frame < 60 * 30 && walker.isTraveling(); frame += 1) walker.update({ steer: null }, 1 / 60)
    expect(walker.isTraveling()).toBe(false)
    expect(walker.position.angleTo(target) * PLANET_RADIUS).toBeLessThan(0.3)
  }
})

test('pameran berada di wilayah asalnya', () => {
  const regions = Object.fromEntries(STATIONS.map(({ slug }) => [slug, REGIONS[regionAt(stationDirection(slug))]]))
  expect(regions).toEqual({
    angklung: 'jawa',
    'batik-tulis': 'jawa',
    'noken-papua': 'papua',
    hanacaraka: 'jawa',
    'dalihan-na-tolu': 'sumatra',
    'subak-tri-hita-karana': 'bali',
    'pantun-gunung-daik': 'lingga',
  })
})

test('laut memisahkan Sumatra dari Jawa dan Jawa dari Bali', () => {
  const hasSeaBetween = (from: StationSlug, to: StationSlug) => {
    const start = stationDirection(from)
    const path = Array.from({ length: 60 }, (_, step) => start.clone().lerp(stationDirection(to), step / 59).normalize())
    return path.some((point) => shoreDistance(point) < 0)
  }
  expect(hasSeaBetween('angklung', 'dalihan-na-tolu')).toBe(true)
  expect(hasSeaBetween('hanacaraka', 'subak-tri-hita-karana')).toBe(true)
  expect(hasSeaBetween('angklung', 'batik-tulis')).toBe(false)
})
