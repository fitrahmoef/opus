import * as THREE from 'three'
import type { StationSlug } from '@/immersive/stations'
import { addMesh, createToon, createWood, PALETTE } from '@/immersive/toolkit'

export const thatch = () => createToon({ color: '#6e5a48', side: THREE.DoubleSide })
const stone = () => createToon({ color: '#b3a99a' })

/** Rumah adat atau bangunan khas untuk tiap pulau, disederhanakan ke bentuk utamanya. */
export const BUILDINGS: Record<StationSlug, () => THREE.Group> = {
  angklung: createJulangNgapak,
  'batik-tulis': createJoglo,
  'noken-papua': createHonai,
  hanacaraka: () => createCandi(),
  'dalihan-na-tolu': createRumahBolon,
  'subak-tri-hita-karana': createCandiBentar,
  'pantun-gunung-daik': createRumahPanggung,
}

export function addStilts(group: THREE.Group, width: number, depth: number, height: number) {
  const wood = createWood(PALETTE.kayu, 101)
  for (const x of [-0.5, 0, 0.5]) {
    for (const z of [-0.5, 0.5]) {
      addMesh(group, new THREE.CylinderGeometry(0.06, 0.08, height + 0.4, 7), wood, [x * width, height / 2 - 0.2, z * depth])
    }
  }
}

/** Atap pelana yang bubungannya melengkung naik ke kedua ujung. */
export function createSaddleRoof(length: number, width: number, height: number, sweep: number): THREE.BufferGeometry {
  const geometry = new THREE.PlaneGeometry(length, 2, 20, 8)
  const position = geometry.getAttribute('position')
  for (let index = 0; index < position.count; index += 1) {
    const along = position.getX(index) / (length / 2)
    const side = position.getY(index)
    const rise = sweep * along * along
    const flare = 1 + Math.max(0, 1 - Math.abs(side)) * 0.28
    position.setXYZ(
      index,
      (along * length * flare) / 2,
      height * (1 - Math.abs(side)) ** 0.85 + rise * (1 - Math.abs(side) * 0.75),
      (side * width) / 2,
    )
  }
  geometry.computeVertexNormals()
  return geometry
}

export function createJulangNgapak(): THREE.Group {
  const group = new THREE.Group()
  addStilts(group, 2.1, 1.5, 0.5)
  addMesh(group, new THREE.BoxGeometry(2.3, 0.1, 1.8), createWood(PALETTE.kayu, 102), [0, 0.52, 0])
  addMesh(group, new THREE.BoxGeometry(2, 1, 1.4), createToon({ color: '#e0c287' }), [0, 1.05, 0])
  addMesh(group, new THREE.BoxGeometry(0.42, 0.75, 0.06), createWood(PALETTE.kayu, 103), [0, 0.95, 0.71])
  const roof = thatch()
  for (const side of [-1, 1]) {
    addMesh(group, new THREE.BoxGeometry(1.35, 0.08, 2.1), roof, [side * 0.52, 1.95, 0], [0, 0, side * -0.72])
    addMesh(group, new THREE.BoxGeometry(0.75, 0.08, 2.1), roof, [side * 1.35, 1.43, 0], [0, 0, side * -0.2])
    // Ujung bubungan bersilang yang disebut capit hurang.
    addMesh(group, new THREE.CylinderGeometry(0.03, 0.03, 0.7, 5), createWood(PALETTE.kayu, 104), [side * 0.11, 2.6, 0.95], [0, 0, side * 0.45])
  }
  return group
}

export function createJoglo(): THREE.Group {
  const group = new THREE.Group()
  const wood = createWood(PALETTE.kayu, 111)
  addMesh(group, new THREE.BoxGeometry(3, 0.3, 2.6), stone(), [0, 0.05, 0])
  for (const x of [-1.25, -0.45, 0.45, 1.25]) {
    for (const z of [-1.05, 1.05]) addMesh(group, new THREE.CylinderGeometry(0.06, 0.07, 1.4, 8), wood, [x, 0.9, z])
  }
  const tile = createToon({ color: '#c4623f', side: THREE.DoubleSide })
  const quarter = Math.PI / 4
  const lower = addMesh(group, new THREE.CylinderGeometry(1.05, 2.35, 0.5, 4, 1, true), tile, [0, 1.8, 0], [0, quarter, 0])
  const upper = addMesh(group, new THREE.CylinderGeometry(0.32, 1.05, 0.9, 4, 1), tile, [0, 2.5, 0], [0, quarter, 0])
  for (const tier of [lower, upper]) tier.scale.y = 1
  addMesh(group, new THREE.BoxGeometry(0.75, 0.12, 0.14), wood, [0, 3, 0])
  return group
}

export function createHonai(): THREE.Group {
  const group = new THREE.Group()
  addMesh(group, new THREE.CylinderGeometry(0.95, 0.95, 1.1, 18), createWood(PALETTE.kayuTerang, 121), [0, 0.45, 0])
  const dome = new THREE.LatheGeometry(
    [[1.35, 0], [1.28, 0.25], [1, 0.75], [0.6, 1.12], [0.2, 1.32], [0, 1.36]].map(([x, y]) => new THREE.Vector2(x, y)),
    22,
  )
  addMesh(group, dome, thatch(), [0, 0.85, 0])
  addMesh(group, new THREE.BoxGeometry(0.45, 0.72, 0.1), createToon({ color: PALETTE.tinta }), [0, 0.35, 0.93])
  return group
}

export function createCandi(colors = { block: '#b3a99a', dark: '#8d8478' }): THREE.Group {
  const group = new THREE.Group()
  const block = createToon({ color: colors.block })
  const dark = createToon({ color: colors.dark })
  for (const [size, y, height] of [[2.3, 0.1, 0.4], [2, 0.42, 0.25], [1.4, 1.05, 1.05], [1.7, 1.65, 0.16], [1.2, 1.95, 0.45], [1.4, 2.22, 0.12], [0.85, 2.48, 0.4]]) {
    addMesh(group, new THREE.BoxGeometry(size, height, size), block, [0, y, 0])
  }
  const stupa = new THREE.LatheGeometry(
    [[0, 0], [0.32, 0], [0.32, 0.12], [0.22, 0.35], [0.07, 0.42], [0.05, 0.75], [0, 0.78]].map(([x, y]) => new THREE.Vector2(x, y)),
    14,
  )
  addMesh(group, stupa, block, [0, 2.68, 0])
  for (const x of [-0.55, 0.55]) {
    for (const z of [-0.55, 0.55]) {
      const corner = addMesh(group, stupa, block, [x, 1.72, z])
      corner.scale.setScalar(0.55)
    }
  }
  addMesh(group, new THREE.BoxGeometry(0.5, 0.8, 0.1), dark, [0, 0.95, 0.69])
  addMesh(group, new THREE.BoxGeometry(0.8, 0.3, 0.7), dark, [0, 0.08, 1.3])
  return group
}

export function createRumahBolon(): THREE.Group {
  const group = new THREE.Group()
  addStilts(group, 1.2, 1.9, 0.6)
  const red = createToon({ color: '#a83a32' })
  const cream = createToon({ color: '#efe3c4' })
  addMesh(group, new THREE.BoxGeometry(1.4, 0.7, 2.3), red, [0, 0.95, 0])
  addMesh(group, new THREE.BoxGeometry(1.5, 0.1, 2.4), cream, [0, 0.63, 0])
  addMesh(group, new THREE.BoxGeometry(1.5, 0.1, 2.4), cream, [0, 1.3, 0])
  const roof = addMesh(group, createSaddleRoof(2.9, 1.9, 1.15, 0.75), thatch(), [0, 1.3, 0], [0, Math.PI / 2, 0])
  roof.receiveShadow = false
  const gable = new THREE.Shape([new THREE.Vector2(-0.7, 0), new THREE.Vector2(0.7, 0), new THREE.Vector2(0, 1.35)])
  const front = createToon({ color: '#c8453a', side: THREE.DoubleSide })
  for (const z of [-1.18, 1.18]) addMesh(group, new THREE.ShapeGeometry(gable), front, [0, 1.35, z])
  return group
}

export function createCandiBentar(): THREE.Group {
  const group = new THREE.Group()
  const brick = createToon({ color: '#cf7a4c' })
  const trim = createToon({ color: '#d9cdb8' })
  for (const side of [-1, 1]) {
    // Sisi dalam rata, sisi luar berundak: satu gapura yang seolah dibelah dua.
    ;[[1.05, 0.5], [0.85, 0.55], [0.66, 0.5], [0.47, 0.45], [0.28, 0.4]].reduce((base, [width, height], index) => {
      addMesh(group, new THREE.BoxGeometry(width, height, 0.75 - index * 0.09), brick, [side * (0.42 + width / 2), base + height / 2, 0])
      addMesh(group, new THREE.BoxGeometry(width + 0.08, 0.08, 0.82 - index * 0.09), trim, [side * (0.42 + width / 2), base + height, 0])
      return base + height
    }, -0.1)
  }
  return group
}

export function createRumahPanggung(): THREE.Group {
  const group = new THREE.Group()
  addStilts(group, 2, 1.4, 0.6)
  addMesh(group, new THREE.BoxGeometry(2.3, 0.1, 2), createWood(PALETTE.kayu, 151), [0, 0.62, 0.1])
  addMesh(group, new THREE.BoxGeometry(2, 0.95, 1.4), createToon({ color: '#e9c34f' }), [0, 1.14, 0])
  const blue = createToon({ color: '#3f7f8f' })
  for (const x of [-0.6, 0.6]) addMesh(group, new THREE.BoxGeometry(0.36, 0.45, 0.06), blue, [x, 1.2, 0.71])
  addMesh(group, new THREE.BoxGeometry(0.4, 0.75, 0.06), createWood(PALETTE.kayu, 152), [0, 1.04, 0.71])
  const roof = createToon({ color: '#4d8a83', side: THREE.DoubleSide })
  const cap = addMesh(group, new THREE.CylinderGeometry(0.55, 1.65, 0.95, 4, 1), roof, [0, 2.05, 0], [0, Math.PI / 4, 0])
  cap.scale.set(1.05, 1, 0.92)
  return group
}
