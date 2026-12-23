import { Vector3 } from 'three'
import { expect, test } from 'vitest'
import { SEED_ARCHIVES } from '@/data/seed'
import { STATIONS, stepStation } from '@/immersive/stations'
import {
  avoidObstacles,
  PLANET_RADIUS,
  shoreDistance,
  stationDirection,
  stepOnSphere,
  tangentToward,
} from '@/immersive/world/terrain'
import { createWalker } from '@/immersive/world/walker'

const islands = STATIONS.map((_, index) => stationDirection(index, STATIONS.length))

test('setiap pameran punya arsip di koleksi awal', () => {
  const slugs = SEED_ARCHIVES.map((archive) => archive.slug)
  for (const { slug } of STATIONS) expect(slugs).toContain(slug)
})

test('navigasi berputar dari ujung ke awal dan sebaliknya', () => {
  expect(stepStation(null, 1, 7)).toBe(0)
  expect(stepStation(6, 1, 7)).toBe(0)
  expect(stepStation(0, -1, 7)).toBe(6)
})

test('setiap pulau dipisahkan laut', () => {
  islands.forEach((island, index) => {
    expect(shoreDistance(island, islands)).toBeGreaterThan(0)
    for (const other of islands.slice(index + 1)) {
      // Jari-jari pulau terlebar sekitar 0,457 radian, termasuk lekuk pantainya.
      expect(island.angleTo(other)).toBeGreaterThan(2 * 0.457)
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
  const walker = createWalker(standing[0], islands, obstacles)

  for (const target of standing) {
    walker.setGoal(target)
    for (let frame = 0; frame < 60 * 30 && walker.isTraveling(); frame += 1) walker.update({ steer: null }, 1 / 60)
    expect(walker.isTraveling()).toBe(false)
    expect(walker.position.angleTo(target) * PLANET_RADIUS).toBeLessThan(0.3)
  }
})
