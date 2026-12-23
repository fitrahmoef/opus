import { Vector3 } from 'three'
import {
  avoidObstacles,
  PLANET_RADIUS,
  shoreDistance,
  stepOnSphere,
  tangentToward,
  type Obstacle,
} from '@/immersive/world/terrain'

const WALK_SPEED = 4
const SAIL_SPEED = 6
const ARRIVAL_DISTANCE = 0.15
const STUCK_SECONDS = 0.8

export interface WalkerInput {
  /** Arah gerak dari tombol, sudah menjadi vektor singgung. Null bila tidak ditekan. */
  steer: Vector3 | null
  /** Kecepatan dari 0 sampai 1, mengikuti dorongan joystick. */
  pace?: number
}

/** Posisi dan arah hadap pemain di permukaan planet, tanpa urusan gambar. */
export function createWalker(start: Vector3, islands: readonly Vector3[], obstacles: readonly Obstacle[]) {
  const position = start.clone()
  const facing = tangentToward(start, islands[0])
  let goal: Vector3 | null = null
  let stuckFor = 0

  const isSailing = () => shoreDistance(position, islands) < -0.012

  function advance(tangent: Vector3, distance: number, ignoresObstacles: boolean) {
    const next = stepOnSphere(position, tangent, distance)
    position.copy(ignoresObstacles ? next : avoidObstacles(next, obstacles))
    facing.copy(tangent).addScaledVector(position, -tangent.dot(position)).normalize()
  }

  return {
    position,
    facing,
    isSailing,
    isTraveling: () => goal !== null,
    setGoal(target: Vector3 | null) {
      goal = target?.clone().normalize() ?? null
      stuckFor = 0
    },
    teleport(target: Vector3, lookAt: Vector3) {
      goal = null
      position.copy(target)
      facing.copy(tangentToward(target, lookAt))
    },
    face(target: Vector3) {
      facing.copy(tangentToward(position, target))
    },
    /** Mengembalikan true selama pemain bergerak. */
    update({ steer, pace = 1 }: WalkerInput, delta: number): boolean {
      const speed = isSailing() ? SAIL_SPEED : WALK_SPEED
      if (steer) {
        goal = null
        advance(steer, speed * pace * delta, false)
        return true
      }
      if (!goal) return false

      const remaining = position.angleTo(goal) * PLANET_RADIUS
      if (remaining < ARRIVAL_DISTANCE) {
        goal = null
        return false
      }
      advance(tangentToward(position, goal), Math.min(speed * delta, remaining), stuckFor > STUCK_SECONDS)
      const progress = remaining - position.angleTo(goal) * PLANET_RADIUS
      // Terjepit di belakang rumah atau pohon: tembus saja supaya perjalanan tidak macet.
      stuckFor = progress < speed * delta * 0.3 ? stuckFor + delta : stuckFor > STUCK_SECONDS ? stuckFor : 0
      return true
    },
  }
}
