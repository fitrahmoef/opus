import * as THREE from 'three'
import { addMesh, createToon, createWood, PALETTE } from '@/immersive/toolkit'
import { createFigure } from '@/immersive/world/figure'

interface HullOptions {
  length: number
  width: number
  /** Tinggi haluan dan buritan. Bagian tengah selalu lebih rendah. */
  ends: number
  middle: number
  material: THREE.Material
}

/** Lambung memanjang di sumbu X, haluannya di kanan. */
function addHull(group: THREE.Group, { length, width, ends, middle, material }: HullOptions) {
  const half = length / 2
  const shape = new THREE.Shape()
  shape.moveTo(-half, ends)
  shape.quadraticCurveTo(-half * 0.6, middle, 0, middle)
  shape.quadraticCurveTo(half * 0.6, middle, half, ends)
  shape.quadraticCurveTo(half * 0.8, 0.05, half * 0.55, 0)
  shape.lineTo(-half * 0.55, 0)
  shape.quadraticCurveTo(-half * 0.8, 0.05, -half, ends)
  const bevel = width * 0.2
  const hull = new THREE.ExtrudeGeometry(shape, {
    depth: width - bevel * 2,
    bevelSize: 0.05,
    bevelThickness: bevel,
    bevelSegments: 2,
  })
  addMesh(group, hull, material, [0, 0.05, bevel - width / 2])
}

function addSail(group: THREE.Group, corners: [number, number][], color: string, depth = 0) {
  const shape = new THREE.Shape(corners.map(([x, y]) => new THREE.Vector2(x, y)))
  addMesh(group, new THREE.ShapeGeometry(shape), createToon({ color, side: THREE.DoubleSide }), [0, 0, depth])
}

/** Pendayung duduk, jadi kakinya tersembunyi di dalam lambung. */
function addRowers(group: THREE.Group, places: number[], shirt: string, cloth: string) {
  const oar = createWood(PALETTE.kayuTerang, 301)
  places.forEach((x, index) => {
    const rower = createFigure({ shirt, cloth }).group
    rower.scale.setScalar(0.72)
    rower.position.set(x, 0.12, 0)
    rower.rotation.y = Math.PI / 2
    group.add(rower)
    const side = index % 2 === 0 ? 1 : -1
    addMesh(group, new THREE.CylinderGeometry(0.02, 0.02, 0.95, 5), oar, [x + 0.16, 0.45, side * 0.36], [side * -0.5, 0, 0])
    addMesh(group, new THREE.BoxGeometry(0.03, 0.28, 0.13), oar, [x + 0.16, 0.06, side * 0.57], [side * -0.5, 0, 0])
  })
}

export function createJalur(): THREE.Group {
  const group = new THREE.Group()
  addHull(group, { length: 4, width: 0.5, ends: 0.72, middle: 0.36, material: createToon({ color: '#b5342c' }) })
  const gold = createToon({ color: '#e9c34f' })
  for (const z of [-0.27, 0.27]) addMesh(group, new THREE.BoxGeometry(2.3, 0.07, 0.03), gold, [0, 0.36, z])
  addRowers(group, [-1.05, -0.5, 0.05, 0.6], '#e9c34f', '#2f7a4f')
  // Anak Coki menari di haluan saat jalurnya memimpin.
  const dancer = createFigure({ shirt: '#1b1d3a', cloth: '#d8394b' }).group
  dancer.scale.setScalar(0.68)
  dancer.position.set(1.4, 0.6, 0)
  dancer.rotation.y = 0.5
  group.add(dancer)
  // Selembayung di buritan.
  addMesh(group, new THREE.TorusGeometry(0.3, 0.05, 7, 18, Math.PI * 1.2), gold, [-1.75, 1.05, 0], [0, 0, -0.4])
  addMesh(group, new THREE.CylinderGeometry(0.03, 0.03, 1.1, 6), gold, [-1.62, 1.2, 0])
  addSail(group, [[-1.6, 1.75], [-1.6, 1.35], [-1.05, 1.55]], '#2f7a4f')
  return group
}

export function createKoraKora(): THREE.Group {
  const group = new THREE.Group()
  const wood = createWood(PALETTE.kayu, 311)
  addHull(group, { length: 3.7, width: 0.6, ends: 1.15, middle: 0.4, material: wood })
  addRowers(group, [-0.8, -0.2, 0.4], '#d8394b', '#1b1d3a')
  const bamboo = createToon({ color: PALETTE.bambu })
  for (const z of [-0.95, 0.95]) addMesh(group, new THREE.CylinderGeometry(0.05, 0.05, 2.5, 7), bamboo, [0, 0.14, z], [0, 0, Math.PI / 2])
  for (const x of [-0.95, 0.95]) addMesh(group, new THREE.CylinderGeometry(0.03, 0.03, 2, 6), bamboo, [x, 0.42, 0], [Math.PI / 2, 0, 0])
  for (const [x, color] of [[-1.7, '#e9c34f'], [1.7, '#d8394b']] as const) {
    addMesh(group, new THREE.CylinderGeometry(0.025, 0.025, 1, 6), wood, [x, 1.6, 0])
    addSail(group, [[x, 2.1], [x, 1.7], [x + 0.5, 1.9]], color)
  }
  return group
}

export function createSandeq(): THREE.Group {
  const group = new THREE.Group()
  const white = createToon({ color: '#f1ece0' })
  addHull(group, { length: 3.8, width: 0.36, ends: 0.85, middle: 0.42, material: white })
  const bamboo = createToon({ color: PALETTE.bambu })
  for (const z of [-1.1, 1.1]) addMesh(group, new THREE.CylinderGeometry(0.05, 0.05, 2.9, 7), bamboo, [0, 0.12, z], [0, 0, Math.PI / 2])
  for (const x of [-0.8, 0.7]) addMesh(group, new THREE.TorusGeometry(1.1, 0.035, 6, 20, Math.PI), bamboo, [x, 0.12, 0], [0, Math.PI / 2, 0]).scale.set(1, 0.45, 1)
  addMesh(group, new THREE.CylinderGeometry(0.03, 0.045, 2.9, 7), bamboo, [0.35, 1.85, 0])
  addSail(group, [[0.4, 3.2], [-1.75, 1.15], [0.4, 0.85]], '#f7f1df', 0.05)
  addMesh(group, new THREE.CylinderGeometry(0.025, 0.025, 2.2, 6), bamboo, [-0.68, 1, 0.06], [0, 0, 1.43])
  return group
}

export function createSmallBoat(): THREE.Group {
  const group = new THREE.Group()
  const wood = createWood(PALETTE.kayuTerang, 321)
  addHull(group, { length: 2.8, width: 0.75, ends: 0.95, middle: 0.5, material: wood })
  const roof = createToon({ color: '#e3bd68', side: THREE.DoubleSide })
  addMesh(group, new THREE.CylinderGeometry(0.45, 0.45, 1, 14, 1, true, 0, Math.PI), roof, [-0.35, 0.62, 0], [Math.PI / 2, 0, Math.PI / 2])
  addMesh(group, new THREE.CylinderGeometry(0.03, 0.04, 2, 7), wood, [0.45, 1.45, 0])
  addSail(group, [[0.42, 2.4], [-0.75, 1.45], [0.42, 1.15]], '#f4ead2', 0.03)
  // Persembahan di dalam perahu.
  const offering = createToon({ color: '#5f9a48' })
  for (const x of [0.62, 0.85]) addMesh(group, new THREE.ConeGeometry(0.13, 0.32, 10), offering, [x, 0.72, 0.05])
  return group
}

export function createPadaw(): THREE.Group {
  const group = new THREE.Group()
  const colors = ['#e9c34f', '#3f8a55', '#d8394b']
  addHull(group, { length: 2.8, width: 0.9, ends: 0.8, middle: 0.5, material: createToon({ color: colors[0] }) })
  // Tujuh haluan: satu bertingkat tiga di tengah, dua lagi bertingkat dua di kiri dan kanan.
  for (const [z, tiers] of [[0, 3], [-0.42, 2], [0.42, 2]]) {
    for (let tier = 0; tier < tiers; tier += 1) {
      const paint = createToon({ color: colors[tier] })
      addMesh(group, new THREE.TorusGeometry(0.62, 0.075, 7, 16, Math.PI / 2), paint, [0.95 - tier * 0.12, 1.12 + tier * 0.27, z], [0, 0, -Math.PI / 2])
    }
  }
  const post = createWood(PALETTE.kayu, 331)
  for (const x of [-0.75, 0.25]) for (const z of [-0.33, 0.33]) addMesh(group, new THREE.CylinderGeometry(0.035, 0.035, 1.3, 6), post, [x, 1.15, z])
  addMesh(group, new THREE.BoxGeometry(1.3, 0.1, 0.95), createToon({ color: colors[2] }), [-0.25, 1.8, 0])
  addMesh(group, new THREE.ConeGeometry(0.75, 0.55, 4), createToon({ color: colors[0] }), [-0.25, 2.1, 0], [0, Math.PI / 4, 0])
  addMesh(group, new THREE.BoxGeometry(0.6, 0.35, 0.5), createToon({ color: colors[1] }), [-0.25, 0.75, 0])
  return group
}
