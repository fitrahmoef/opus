import * as THREE from 'three'
import { addMesh, createToon, createWood, PALETTE } from '@/immersive/toolkit'
import { addStilts, thatch } from '@/immersive/world/buildings'

const STONE = '#b3a99a'

/** Atap pelana lurus. Bubungannya di sumbu X. */
function addGableRoof(group: THREE.Group, length: number, span: number, rise: number, base: number, material: THREE.Material) {
  const slope = Math.hypot(span / 2, rise)
  const tilt = Math.atan2(rise, span / 2)
  for (const side of [-1, 1]) {
    addMesh(group, new THREE.BoxGeometry(length, 0.08, slope), material, [0, base + rise / 2, (side * span) / 4], [side * tilt, 0, 0])
  }
  const gable = new THREE.Shape([[-span / 2, 0], [span / 2, 0], [0, rise]].map(([x, y]) => new THREE.Vector2(x, y)))
  const wall = createToon({ color: '#d9b27a', side: THREE.DoubleSide })
  for (const x of [-1, 1]) addMesh(group, new THREE.ShapeGeometry(gable), wall, [x * (length / 2 - 0.12), base, 0], [0, Math.PI / 2, 0])
}

export function createRumohAceh(): THREE.Group {
  const group = new THREE.Group()
  addStilts(group, 2.5, 1.2, 0.85)
  addMesh(group, new THREE.BoxGeometry(2.8, 0.75, 1.4), createToon({ color: '#5b3626' }), [0, 1.3, 0])
  const carving = createToon({ color: '#e9c34f' })
  for (const y of [0.95, 1.66]) addMesh(group, new THREE.BoxGeometry(2.9, 0.08, 1.5), carving, [0, y, 0])
  const window = createToon({ color: '#d8394b' })
  for (const x of [-0.95, 0.95]) addMesh(group, new THREE.BoxGeometry(0.42, 0.4, 0.06), window, [x, 1.3, 0.71])
  addMesh(group, new THREE.BoxGeometry(0.4, 0.62, 0.06), createWood(PALETTE.kayuTerang, 341), [0, 1.26, 0.71])
  addGableRoof(group, 3.3, 1.9, 0.95, 1.7, thatch())
  addMesh(group, new THREE.BoxGeometry(0.42, 0.06, 1.15), createWood(PALETTE.kayu, 342), [0, 0.5, 1.15], [0.8, 0, 0])
  return group
}

export function createBubunganTinggi(): THREE.Group {
  const group = new THREE.Group()
  addStilts(group, 2.4, 1.2, 0.5)
  const wall = createWood(PALETTE.kayuTerang, 351)
  addMesh(group, new THREE.BoxGeometry(2.7, 0.7, 1.2), wall, [0, 0.95, 0])
  const tile = createToon({ color: '#5a4438' })
  // Bubungan tengah menjulang, dua anjungnya rendah.
  addMesh(group, new THREE.ConeGeometry(1.15, 1.9, 4), tile, [0, 2.2, 0], [0, Math.PI / 4, 0])
  for (const side of [-1, 1]) {
    addMesh(group, new THREE.ConeGeometry(0.75, 0.55, 4), tile, [side * 1, 1.55, 0], [0, Math.PI / 4, 0])
    addMesh(group, new THREE.BoxGeometry(0.3, 0.38, 0.05), createToon({ color: '#3f7f8f' }), [side * 0.95, 1, 0.61])
  }
  addMesh(group, new THREE.BoxGeometry(1.5, 0.06, 1), tile, [0, 1.45, 0.95], [0.4, 0, 0])
  for (const x of [-0.6, 0.6]) addMesh(group, new THREE.CylinderGeometry(0.04, 0.04, 1.3, 7), wall, [x, 0.65, 1.3])
  addMesh(group, new THREE.BoxGeometry(0.42, 0.65, 0.05), createToon({ color: PALETTE.tinta }), [0, 0.95, 0.61])
  return group
}

export function createLeuit(): THREE.Group {
  const group = new THREE.Group()
  addStilts(group, 1, 0.9, 0.75)
  // Badannya melebar ke atas.
  addMesh(group, new THREE.CylinderGeometry(1.12, 0.82, 1.25, 4), createToon({ color: '#d9b878' }), [0, 1.35, 0], [0, Math.PI / 4, 0])
  const frame = createWood(PALETTE.kayu, 361)
  addMesh(group, new THREE.BoxGeometry(1.35, 0.1, 1.35), frame, [0, 0.74, 0])
  addMesh(group, new THREE.BoxGeometry(1.7, 0.1, 1.7), frame, [0, 1.98, 0])
  addMesh(group, new THREE.BoxGeometry(0.4, 0.42, 0.06), frame, [0, 1.5, 0.76], [0.15, 0, 0])
  addGableRoof(group, 2.2, 2.1, 0.95, 2, thatch())
  return group
}

export function createLumbung(): THREE.Group {
  const group = new THREE.Group()
  addStilts(group, 1.5, 1.2, 0.8)
  const wood = createWood(PALETTE.kayu, 371)
  addMesh(group, new THREE.BoxGeometry(1.9, 0.12, 1.5), wood, [0, 0.5, 0])
  for (const x of [-0.75, 0.75]) for (const z of [-0.6, 0.6]) addMesh(group, new THREE.CylinderGeometry(0.17, 0.17, 0.05, 12), wood, [x, 0.98, z])
  // Atap berbentuk topi, melengkung sampai hampir menutup badan.
  const profile = new THREE.Shape()
  profile.moveTo(-1.2, 0)
  profile.bezierCurveTo(-0.72, 0.25, -1.05, 1.35, 0, 1.75)
  profile.bezierCurveTo(1.05, 1.35, 0.72, 0.25, 1.2, 0)
  const roof = new THREE.ExtrudeGeometry(profile, { depth: 1.6, bevelEnabled: false, curveSegments: 14 })
  addMesh(group, roof, createToon({ color: '#8a6f4d' }), [0, 1.05, -0.8])
  addMesh(group, new THREE.PlaneGeometry(0.8, 0.75), createToon({ color: '#e0c287' }), [0, 1.65, 0.81])
  addMesh(group, new THREE.BoxGeometry(0.34, 0.4, 0.05), wood, [0, 1.62, 0.83])
  return group
}

export function createBaileo(): THREE.Group {
  const group = new THREE.Group()
  addStilts(group, 2.4, 1.6, 0.4)
  const wood = createWood(PALETTE.kayuTerang, 381)
  addMesh(group, new THREE.BoxGeometry(2.7, 0.12, 1.9), wood, [0, 0.55, 0])
  for (const x of [-1.2, -0.4, 0.4, 1.2]) for (const z of [-0.8, 0.8]) addMesh(group, new THREE.CylinderGeometry(0.06, 0.06, 1.15, 7), wood, [x, 1.15, z])
  // Balai terbuka: hanya pagar pendek, tanpa dinding.
  for (const x of [-0.85, 0.85]) addMesh(group, new THREE.BoxGeometry(0.85, 0.28, 0.05), wood, [x, 0.78, 0.82])
  addGableRoof(group, 3.1, 2.4, 1.05, 1.7, thatch())
  const stone = createToon({ color: STONE })
  for (const [x, y] of [[0, 0.12], [0.02, 0.3]]) addMesh(group, new THREE.BoxGeometry(0.75 - y, 0.18, 0.4), stone, [x, y, 1.4 - y * 0.6])
  return group
}

export function createKakiSeribu(): THREE.Group {
  const group = new THREE.Group()
  const pole = createWood(PALETTE.kayu, 391)
  for (let column = 0; column < 7; column += 1) {
    for (let row = 0; row < 4; row += 1) {
      const lean = ((column % 3) - 1) * 0.07
      addMesh(group, new THREE.CylinderGeometry(0.035, 0.035, 1.35, 5), pole, [column * 0.38 - 1.14, 0.55, row * 0.42 - 0.63], [0, 0, lean])
    }
  }
  addMesh(group, new THREE.BoxGeometry(2.7, 0.75, 1.55), createToon({ color: '#a87a4c' }), [0, 1.55, 0])
  addMesh(group, new THREE.BoxGeometry(0.4, 0.6, 0.06), createToon({ color: PALETTE.tinta }), [0, 1.48, 0.78])
  addGableRoof(group, 3, 2, 0.7, 1.92, thatch())
  addMesh(group, new THREE.BoxGeometry(0.36, 0.06, 1.45), pole, [0, 0.6, 1.2], [0.95, 0, 0])
  return group
}

export function createBenteng(): THREE.Group {
  const group = new THREE.Group()
  const stone = createToon({ color: STONE })
  const dark = createToon({ color: '#8d8478' })
  for (const side of [-1, 1]) {
    addMesh(group, new THREE.BoxGeometry(1.05, 1.15, 0.7), stone, [side * 0.98, 0.5, 0])
    for (const x of [0.62, 0.98, 1.34]) addMesh(group, new THREE.BoxGeometry(0.22, 0.24, 0.7), stone, [side * x, 1.18, 0])
    addMesh(group, new THREE.BoxGeometry(0.5, 0.06, 0.02), dark, [side * 0.95, 0.65, 0.36])
    addMesh(group, new THREE.BoxGeometry(0.4, 0.06, 0.02), dark, [side * 1.1, 0.35, 0.36])
  }
  // Gerbang dengan pondok di atasnya.
  addMesh(group, new THREE.BoxGeometry(1.15, 0.35, 0.75), stone, [0, 1.25, 0])
  addMesh(group, new THREE.BoxGeometry(0.85, 0.45, 0.6), createWood(PALETTE.kayuTerang, 401), [0, 1.65, 0])
  addMesh(group, new THREE.ConeGeometry(0.85, 0.6, 4), thatch(), [0, 2.15, 0], [0, Math.PI / 4, 0])
  const iron = createToon({ color: '#3a3d4d' })
  addMesh(group, new THREE.CylinderGeometry(0.09, 0.13, 0.95, 12), iron, [1.1, 0.35, 0.75], [Math.PI / 2 - 0.15, 0, 0])
  for (const x of [0.96, 1.24]) addMesh(group, new THREE.CylinderGeometry(0.16, 0.16, 0.05, 12), createWood(PALETTE.kayu, 402), [x, 0.16, 0.6], [0, 0, Math.PI / 2])
  return group
}

export function createTabut(): THREE.Group {
  const group = new THREE.Group()
  const colors = ['#d8394b', '#e9c34f', '#3f7f8f', '#3f8a55', '#d8394b']
  const trim = createToon({ color: '#f4ead2' })
  addMesh(group, new THREE.BoxGeometry(1.6, 0.3, 1.6), createWood(PALETTE.kayu, 411), [0, 0.25, 0])
  colors.forEach((color, index) => {
    const size = 1.3 - index * 0.23
    const y = 0.68 + index * 0.52
    addMesh(group, new THREE.BoxGeometry(size, 0.46, size), createToon({ color }), [0, y, 0])
    addMesh(group, new THREE.BoxGeometry(size + 0.16, 0.07, size + 0.16), trim, [0, y + 0.25, 0])
    addMesh(group, new THREE.BoxGeometry(size * 0.35, 0.28, 0.04), trim, [0, y - 0.03, size / 2])
  })
  const gold = createToon({ color: '#e9c34f' })
  addMesh(group, new THREE.SphereGeometry(0.16, 14, 10), gold, [0, 3.18, 0])
  addMesh(group, new THREE.ConeGeometry(0.05, 0.35, 8), gold, [0, 3.45, 0])
  return group
}
