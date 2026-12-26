import * as THREE from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'

export const PALETTE = {
  nila: '#232f72',
  tinta: '#1b1d3a',
  lontar: '#ebcf86',
  tali: '#d8394b',
  kayu: '#8f5632',
  kayuTerang: '#bd8450',
  bambu: '#e3bd68',
  api: '#ffb45e',
} as const

/** Pameran di satu perhentian. +Z lokal menghadap pengunjung. */
export interface Exhibit {
  group: THREE.Group
  eye: THREE.Vector3
  focus: THREE.Vector3
  update: (time: number, delta: number) => void
  interact: (target?: THREE.Object3D) => void
}

/** Pembangkit acak berbenih supaya bentuk pendopo sama di setiap kunjungan. */
export function createRandom(seed: number): () => number {
  let state = seed
  return () => {
    state = (state + 0x6d2b79f5) | 0
    let mixed = Math.imul(state ^ (state >>> 15), 1 | state)
    mixed = (mixed + Math.imul(mixed ^ (mixed >>> 7), 61 | mixed)) ^ mixed
    return ((mixed ^ (mixed >>> 14)) >>> 0) / 4294967296
  }
}

export function paintTexture(
  width: number,
  height: number,
  paint: (context: CanvasRenderingContext2D) => void,
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  const context = canvas.getContext('2d')
  if (!context) throw new Error('Kanvas 2D tidak tersedia')
  paint(context)

  const texture = new THREE.CanvasTexture(canvas)
  texture.colorSpace = THREE.SRGBColorSpace
  texture.wrapS = THREE.RepeatWrapping
  texture.wrapT = THREE.RepeatWrapping
  texture.anisotropy = 4
  return texture
}

export function createWoodTexture(color: string, seed: number): THREE.CanvasTexture {
  const random = createRandom(seed)
  return paintTexture(256, 256, (context) => {
    context.fillStyle = color
    context.fillRect(0, 0, 256, 256)
    for (let index = 0; index < 90; index += 1) {
      const y = random() * 256
      context.strokeStyle = random() > 0.5 ? 'rgba(20,8,0,0.2)' : 'rgba(255,210,150,0.09)'
      context.lineWidth = 0.5 + random() * 2
      context.beginPath()
      context.moveTo(0, y)
      context.bezierCurveTo(80, y + random() * 8 - 4, 170, y + random() * 8 - 4, 256, y)
      context.stroke()
    }
  })
}

const toneSteps = new THREE.DataTexture(new Uint8Array([120, 190, 255]), 3, 1, THREE.RedFormat)
toneSteps.minFilter = THREE.NearestFilter
toneSteps.magFilter = THREE.NearestFilter
toneSteps.needsUpdate = true

/** Warna datar tiga tingkat, pasangan garis tinta dari ink.ts. */
export function createToon(parameters: THREE.MeshToonMaterialParameters): THREE.MeshToonMaterial {
  return new THREE.MeshToonMaterial({ gradientMap: toneSteps, ...parameters })
}

export function createWood(color: string = PALETTE.kayu, seed = 7): THREE.MeshToonMaterial {
  return createToon({ map: createWoodTexture(color, seed) })
}

export function addMesh(
  parent: THREE.Object3D,
  geometry: THREE.BufferGeometry,
  material: THREE.Material,
  position: [number, number, number] = [0, 0, 0],
  rotation: [number, number, number] = [0, 0, 0],
): THREE.Mesh {
  const mesh = new THREE.Mesh(geometry, material)
  mesh.position.set(...position)
  mesh.rotation.set(...rotation)
  mesh.castShadow = true
  mesh.receiveShadow = true
  parent.add(mesh)
  return mesh
}

/** Menggabungkan bagian model yang bahannya sama, supaya planet tetap lancar walau asetnya banyak. */
export function mergeByMaterial(model: THREE.Group): THREE.Group {
  const parts = new Map<THREE.Material, THREE.BufferGeometry[]>()
  model.updateMatrixWorld(true)
  model.traverse((object) => {
    if (!(object instanceof THREE.Mesh)) return
    const geometry: THREE.BufferGeometry = object.geometry.index ? object.geometry.toNonIndexed() : object.geometry.clone()
    object.geometry.dispose()
    parts.set(object.material, [...(parts.get(object.material) ?? []), geometry.applyMatrix4(object.matrixWorld)])
  })
  const merged = new THREE.Group()
  for (const [material, geometries] of parts) {
    addMesh(merged, mergeGeometries(geometries), material)
    for (const geometry of geometries) geometry.dispose()
  }
  return merged
}

/** Mendekati target tanpa bergantung pada laju bingkai. */
export function approach(current: number, target: number, speed: number, delta: number): number {
  return THREE.MathUtils.damp(current, target, speed, delta)
}

/** Objek di lapisan ini tidak ikut digaris tinta. */
export const NO_INK_LAYER = 1

/** Awan: tidak digaris isinya, tapi menutupi garis tinta benda di belakangnya. */
export const CLOUD_LAYER = 2

export function createGlow(color: string, size: number): THREE.Sprite {
  const map = paintTexture(128, 128, (context) => {
    const gradient = context.createRadialGradient(64, 64, 0, 64, 64, 64)
    gradient.addColorStop(0, 'rgba(255,255,255,1)')
    gradient.addColorStop(0.25, 'rgba(255,255,255,0.35)')
    gradient.addColorStop(1, 'rgba(255,255,255,0)')
    context.fillStyle = gradient
    context.fillRect(0, 0, 128, 128)
  })
  const glow = new THREE.Sprite(
    new THREE.SpriteMaterial({
      map,
      color,
      transparent: true,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    }),
  )
  glow.scale.setScalar(size)
  // Cahaya hanya hiasan, jadi jangan sampai menghalangi klik ke pameran.
  glow.layers.set(NO_INK_LAYER)
  glow.raycast = () => {}
  return glow
}

export function disposeScene(scene: THREE.Scene) {
  scene.traverse((object) => {
    if (!(object instanceof THREE.Mesh || object instanceof THREE.Sprite)) return
    object.geometry.dispose()
    const materials: THREE.Material[] = [object.material].flat()
    for (const material of materials) {
      if ('map' in material && material.map instanceof THREE.Texture) material.map.dispose()
      material.dispose()
    }
  })
}
