import * as THREE from 'three'
import { addMesh, createToon, createWood, PALETTE } from '@/immersive/toolkit'

export type PlantKind = 'palm' | 'tree' | 'bamboo' | 'pine'

const PLANTS: Record<PlantKind, () => THREE.Group> = {
  palm: createPalm,
  tree: createTree,
  bamboo: createBamboo,
  pine: createPine,
}

export function createPlant(kind: PlantKind, scale: number): THREE.Group {
  const plant = PLANTS[kind]()
  plant.scale.setScalar(scale)
  return plant
}

function createPalm(): THREE.Group {
  const group = new THREE.Group()
  const curve = new THREE.QuadraticBezierCurve3(
    new THREE.Vector3(0, -0.2, 0),
    new THREE.Vector3(0.05, 1.1, 0),
    new THREE.Vector3(0.42, 2.1, 0),
  )
  addMesh(group, new THREE.TubeGeometry(curve, 10, 0.075, 7), createWood('#a87a52', 201))
  const frond = new THREE.PlaneGeometry(0.34, 1.25, 2, 6)
  const position = frond.getAttribute('position')
  for (let index = 0; index < position.count; index += 1) {
    const reach = position.getY(index) / 1.25 + 0.5
    const width = Math.sin(Math.min(1, reach * 1.05 + 0.08) * Math.PI) + 0.12
    const x = position.getX(index) * width
    position.setXYZ(index, x, 0.28 * Math.sin(reach * 2.2) - reach * reach * 0.62 - Math.abs(x) * 0.5, reach * 1.25)
  }
  frond.computeVertexNormals()
  const green = createToon({ color: '#4f9a4e', side: THREE.DoubleSide })
  for (let index = 0; index < 8; index += 1) addMesh(group, frond, green, [0.42, 2.08, 0], [0, index * 0.785, 0])
  const nut = createToon({ color: '#c98b3c' })
  for (let index = 0; index < 3; index += 1) {
    addMesh(group, new THREE.SphereGeometry(0.085, 10, 8), nut, [0.42 + Math.cos(index * 2.1) * 0.12, 1.98, Math.sin(index * 2.1) * 0.12])
  }
  return group
}

function createTree(): THREE.Group {
  const group = new THREE.Group()
  addMesh(group, new THREE.CylinderGeometry(0.08, 0.13, 1, 7), createWood('#8a5f43', 211), [0, 0.35, 0])
  const leaves = createToon({ color: '#3f8a55' })
  for (const [x, y, z, radius] of [[0, 1.2, 0, 0.5], [0.34, 1, 0.12, 0.34], [-0.32, 1.02, -0.08, 0.36], [0.05, 1.55, -0.1, 0.33]]) {
    addMesh(group, new THREE.SphereGeometry(radius, 12, 9), leaves, [x, y, z])
  }
  return group
}

function createBamboo(): THREE.Group {
  const group = new THREE.Group()
  const stem = createToon({ color: '#9fbf55' })
  const leaves = createToon({ color: '#6faf4f' })
  for (let index = 0; index < 6; index += 1) {
    const angle = index * 1.05
    const height = 1.7 + (index % 3) * 0.35
    const lean = 0.1 + (index % 2) * 0.06
    const culm = new THREE.Group()
    culm.position.set(Math.cos(angle) * 0.17, 0, Math.sin(angle) * 0.17)
    culm.rotation.set(Math.sin(angle) * lean, 0, -Math.cos(angle) * lean)
    addMesh(culm, new THREE.CylinderGeometry(0.03, 0.04, height, 6), stem, [0, height / 2 - 0.1, 0])
    const crown = addMesh(culm, new THREE.SphereGeometry(0.22, 9, 7), leaves, [0, height, 0])
    crown.scale.y = 1.7
    group.add(culm)
  }
  return group
}

function createPine(): THREE.Group {
  const group = new THREE.Group()
  addMesh(group, new THREE.CylinderGeometry(0.06, 0.1, 0.7, 7), createWood(PALETTE.kayu, 221), [0, 0.2, 0])
  const leaves = createToon({ color: '#2f7a62' })
  for (let tier = 0; tier < 3; tier += 1) {
    addMesh(group, new THREE.ConeGeometry(0.5 - tier * 0.12, 0.65, 9), leaves, [0, 0.75 + tier * 0.4, 0])
  }
  return group
}
