import { MathUtils, Vector3 } from 'three'

export const PLANET_RADIUS = 15
export const SEA_RADIUS = PLANET_RADIUS - 0.2
const LAND_RADIUS = 0.4
const SEABED_DEPTH = 0.7

const GOLDEN_ANGLE = Math.PI * (3 - Math.sqrt(5))

/** Titik pulau disebar merata dengan spiral Fibonacci. */
export function stationDirection(index: number, total: number): Vector3 {
  const y = 1 - (2 * (index + 0.5)) / total
  const radius = Math.sqrt(1 - y * y)
  const angle = index * GOLDEN_ANGLE
  return new Vector3(Math.cos(angle) * radius, y, Math.sin(angle) * radius)
}

/** Positif di daratan, negatif di laut. Nilainya jarak sudut ke garis pantai. */
export function shoreDistance(direction: Vector3, islands: readonly Vector3[]): number {
  const { x, y, z } = direction
  const wobble = Math.sin(x * 9 + z * 4) * 0.025 + Math.sin(y * 13 - x * 6) * 0.02 + Math.sin(z * 17 + y * 5) * 0.012
  const nearest = Math.min(...islands.map((island) => direction.angleTo(island)))
  return LAND_RADIUS + wobble - nearest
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
