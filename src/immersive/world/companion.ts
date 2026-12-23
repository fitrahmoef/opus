import * as THREE from 'three'
import { approach } from '@/immersive/toolkit'
import {
  avoidObstacles,
  groundRadius,
  PLANET_RADIUS,
  SEA_RADIUS,
  shoreDistance,
  tangentToward,
  type Obstacle,
} from '@/immersive/world/terrain'
import { createTiger } from '@/immersive/world/tiger'

/** Tempat harimau di sekitar pemain: [ke samping, ke depan]. */
const SPOTS = [
  [0.95, 0.25],
  [-0.95, 0.25],
  [0.5, -0.8],
] as const
/** Di buritan, supaya wajahnya terlihat dari kamera dan tidak tertutup pemain. */
const STERN = new THREE.Vector3(0, 0.12, -0.45)
const MOVING_SPEED = 0.35

export interface CompanionInput {
  player: THREE.Object3D
  position: THREE.Vector3
  facing: THREE.Vector3
  eye: THREE.Vector3
  isSailing: boolean
}

/** Harimau yang mengikuti pemain, lalu menoleh ke pengunjung saat berhenti. */
export function createCompanion(islands: readonly THREE.Vector3[], obstacles: readonly Obstacle[]) {
  const tiger = createTiger()
  const { group } = tiger
  const heading = new THREE.Vector3(0, 0, 1)
  let stride = 0
  let isPlaced = false
  let isAboard = false

  function getSpot(position: THREE.Vector3, facing: THREE.Vector3): THREE.Vector3 {
    const across = facing.clone().cross(position)
    const spots = SPOTS.map(([side, ahead]) =>
      avoidObstacles(
        position
          .clone()
          .addScaledVector(across, side / PLANET_RADIUS)
          .addScaledVector(facing, ahead / PLANET_RADIUS)
          .normalize(),
        obstacles,
      ),
    )
    // Di tepi pantai, pilih sisi yang masih daratan.
    const dry = spots.find((spot) => shoreDistance(spot, islands) > 0) ?? position.clone()
    return dry.multiplyScalar(Math.max(SEA_RADIUS, groundRadius(shoreDistance(dry, islands))))
  }

  return {
    group,
    hop: tiger.hop,
    update({ player, position, facing, eye, isSailing }: CompanionInput, time: number, delta: number) {
      if (isPlaced && isSailing !== isAboard) tiger.hop()
      isAboard = isSailing
      player.updateWorldMatrix(true, false)
      const target = isSailing ? player.localToWorld(STERN.clone()) : getSpot(position, facing)
      const before = group.position.clone()
      if (isPlaced) group.position.lerp(target, 1 - Math.exp(-(isSailing ? 30 : 5) * delta))
      else group.position.copy(target)
      isPlaced = true

      const up = group.position.clone().normalize()
      const travel = group.position.clone().sub(before)
      const speed = delta > 0 ? travel.length() / delta : 0
      const isWalking = !isSailing && speed > MOVING_SPEED
      stride = approach(stride, isWalking ? 1 : 0, 10, delta)

      const ahead = isWalking ? up.clone().addScaledVector(travel.normalize(), 0.1).normalize() : eye.clone().normalize()
      const wanted = tangentToward(up, ahead)
      heading.lerp(wanted, 1 - Math.exp(-8 * delta)).addScaledVector(up, -heading.dot(up))
      if (heading.lengthSq() < 1e-6) heading.copy(wanted)
      heading.normalize()
      const side = up.clone().cross(heading)
      group.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(side, up, heading))
      tiger.animate(time, stride, delta)
    },
  }
}
