import { Vector3 } from 'three'

const WALK_SPEED = 3.6
const ARRIVAL_DISTANCE = 0.06
/** Lantai yang bebas dari rak di kiri kanan, pintu masuk, dan bangku di ujung lorong. */
const FLOOR = { halfWidth: 2.6, front: 6, back: -12.3 }
const CAMERA_SPACE = { halfWidth: 2.9, front: 7.2, back: -13.6 }
const SHELF_REACH = { across: 1.1, along: 2.2 }

export function keepOnFloor(point: Vector3): Vector3 {
  point.x = Math.min(FLOOR.halfWidth, Math.max(-FLOOR.halfWidth, point.x))
  point.z = Math.min(FLOOR.front, Math.max(FLOOR.back, point.z))
  return point
}

export const isOnFloor = (point: Vector3) => keepOnFloor(point.clone()).distanceTo(point) < 0.5

/** Seberapa jauh kamera boleh mundur ke arah itu sebelum menembus rak atau dinding. */
export function getRoomBehind(position: Vector3, direction: Vector3, wanted: number): number {
  const across = direction.x > 0 ? CAMERA_SPACE.halfWidth - position.x : -CAMERA_SPACE.halfWidth - position.x
  const along = (direction.z > 0 ? CAMERA_SPACE.front : CAMERA_SPACE.back) - position.z
  const limits = [direction.x && across / direction.x, direction.z && along / direction.z].filter((limit) => limit > 0)
  return Math.min(wanted, ...limits)
}

/** Rak yang sedang didekati pengunjung, atau null bila ia berada di tengah lorong. */
export function findNearShelf(position: Vector3, shelves: readonly Vector3[]): number | null {
  const index = shelves.findIndex(
    (shelf) =>
      position.x * Math.sign(shelf.x) > SHELF_REACH.across && Math.abs(position.z - shelf.z) < SHELF_REACH.along,
  )
  return index === -1 ? null : index
}

/** Posisi dan arah hadap pengunjung di lantai perpustakaan, tanpa urusan gambar. */
export function createStroller(start: Vector3) {
  const position = start.clone()
  const facing = new Vector3(0, 0, 1)
  let goal: Vector3 | null = null

  return {
    position,
    facing,
    setGoal(target: Vector3) {
      goal = keepOnFloor(target.clone().setY(0))
    },
    teleport(target: Vector3) {
      goal = null
      position.copy(keepOnFloor(target.clone().setY(0)))
    },
    /** Mengembalikan true selama pengunjung bergerak. `pace` dari 0 sampai 1. */
    update(steer: Vector3 | null, pace: number, delta: number): boolean {
      if (steer) {
        goal = null
        facing.copy(steer)
        keepOnFloor(position.addScaledVector(steer, WALK_SPEED * pace * delta))
        return true
      }
      if (!goal) return false
      const travel = goal.clone().sub(position)
      const remaining = travel.length()
      if (remaining < ARRIVAL_DISTANCE) {
        goal = null
        return false
      }
      facing.copy(travel.normalize())
      position.addScaledVector(facing, Math.min(WALK_SPEED * delta, remaining))
      return true
    },
  }
}
