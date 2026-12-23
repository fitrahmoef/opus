import * as THREE from 'three'
import { addMesh, approach, createRandom, createToon, createWood, PALETTE, type Exhibit } from '@/immersive/toolkit'

const TERRACES = 6
const STEP_HEIGHT = 0.13
const TABLE_HEIGHT = 0.62
const DRY = new THREE.Color('#b98f56')
const WET = new THREE.Color('#7cc7dd')

export function createSubak(): Exhibit {
  const group = new THREE.Group()
  addMesh(group, new THREE.CylinderGeometry(1.62, 1.5, 0.14, 40), createWood(PALETTE.kayu, 81), [0, TABLE_HEIGHT - 0.07, 0])
  addMesh(group, new THREE.CylinderGeometry(0.5, 0.75, TABLE_HEIGHT - 0.1, 20), createWood(PALETTE.kayu, 82), [0, 0.27, 0])

  const earth = createToon({ color: '#5f8f45' })
  const sprout = createToon({ color: '#b7dd68' })
  const random = createRandom(9)

  const fields = Array.from({ length: TERRACES }, (_, level) => {
    const radius = 1.45 - level * 0.21
    const y = TABLE_HEIGHT + level * STEP_HEIGHT
    // Titik pusat bergeser ke belakang agar teras terlihat turun ke arah pengunjung.
    const center: [number, number, number] = [0, y, -level * 0.115]
    const bank = new THREE.ExtrudeGeometry(createContour(radius, level), { depth: STEP_HEIGHT, bevelEnabled: false, curveSegments: 6 })
    addMesh(group, bank, earth, center, [-Math.PI / 2, 0, 0])

    const surface = createToon({ color: DRY })
    addMesh(
      group,
      new THREE.ShapeGeometry(createContour(radius * 0.955, level), 6),
      surface,
      [center[0], y + STEP_HEIGHT + 0.004, center[2]],
      [-Math.PI / 2, 0, 0],
    )

    const shoots = new THREE.InstancedMesh(new THREE.ConeGeometry(0.012, 0.075, 4), sprout, 46)
    const matrix = new THREE.Matrix4()
    for (let index = 0; index < 46; index += 1) {
      const angle = (index / 46) * Math.PI * 2
      const reach = radius * (0.86 + random() * 0.05) * contourScale(angle, level)
      matrix.setPosition(Math.cos(angle) * reach, y + STEP_HEIGHT + 0.04, center[2] - Math.sin(angle) * reach)
      shoots.setMatrixAt(index, matrix)
    }
    group.add(shoots)
    return { surface, wetness: 0 }
  })

  addShrine(group, TABLE_HEIGHT + TERRACES * STEP_HEIGHT, -(TERRACES - 1) * 0.115)

  let isFlowing = false
  let elapsed = 0

  return {
    group,
    eye: new THREE.Vector3(0, 2.15, 3.2),
    focus: new THREE.Vector3(0, 1.05, 0),
    update: (_time, delta) => {
      elapsed = isFlowing ? elapsed + delta : 0
      fields.forEach((field, level) => {
        const turn = (TERRACES - 1 - level) * 0.55
        field.wetness = approach(field.wetness, isFlowing && elapsed > turn ? 1 : 0, 3, delta)
        field.surface.color.lerpColors(DRY, WET, field.wetness)
      })
    },
    interact: () => {
      isFlowing = !isFlowing
    },
  }
}

function contourScale(angle: number, level: number): number {
  return 1 + Math.sin(angle * 3 + level * 0.7) * 0.05 + Math.sin(angle * 5 - level) * 0.03
}

function createContour(radius: number, level: number): THREE.Shape {
  const points = Array.from({ length: 48 }, (_, index) => {
    const angle = (index / 48) * Math.PI * 2
    const reach = radius * contourScale(angle, level)
    return new THREE.Vector2(Math.cos(angle) * reach, Math.sin(angle) * reach)
  })
  return new THREE.Shape(points)
}

/** Meru beratap ijuk bertumpuk, seperti pura air tempat subak bermusyawarah. */
function addShrine(group: THREE.Group, baseHeight: number, z: number) {
  const stone = createToon({ color: '#a4633f' })
  const thatch = createToon({ color: '#2b2528' })
  addMesh(group, new THREE.BoxGeometry(0.24, 0.1, 0.24), stone, [0, baseHeight + 0.05, z])
  addMesh(group, new THREE.BoxGeometry(0.13, 0.16, 0.13), stone, [0, baseHeight + 0.17, z])
  for (let tier = 0; tier < 5; tier += 1) {
    addMesh(
      group,
      new THREE.ConeGeometry(0.21 - tier * 0.03, 0.11, 4),
      thatch,
      [0, baseHeight + 0.3 + tier * 0.1, z],
      [0, Math.PI / 4, 0],
    )
  }
}
